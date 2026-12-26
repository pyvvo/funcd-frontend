import { IStoryDrive, IStoryDriveFile } from './types';

const login = 'https://login.microsoftonline.com/common/oauth2/v2.0';
const graph = 'https://graph.microsoft.com/v1.0';
const scope = 'Files.Read User.Read';

interface IGraphItem {
  id: string;
  name: string;
  folder?: object;
  '@microsoft.graph.downloadUrl'?: string;
}

interface IGraphPage {
  value: IGraphItem[];
  '@odata.nextLink'?: string;
}

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const randomText = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

// A real OneDrive, read from this page alone, to try the component on your own
// files: the access stays in memory and only reads. An app signs in from its
// back end instead, which keeps the access to sync on its own.
//
// The client ID is the one of an app registered at Microsoft Entra: for any
// organization and personal accounts, with the single-page redirect URI
// http://localhost:3002/one-drive.html.
export const createOneDrive = (clientId: string): IStoryDrive => {
  const redirectUri = `${location.origin}/one-drive.html`;
  let token = '';
  let giveUp: (() => void) | undefined;

  // What Microsoft answers, which .storybook/static/one-drive.html passes on.
  const signInAnswer = (state: string) =>
    new Promise<URLSearchParams>((resolve, reject) => {
      const channel = new BroadcastChannel('one-drive');
      channel.onmessage = ({ data }: MessageEvent<string>) => {
        const answer = new URLSearchParams(data);
        if (answer.get('state') !== state) return;
        channel.close();
        resolve(answer);
      };
      giveUp = () => {
        channel.close();
        reject(new Error('The sign-in was given up'));
      };
    });

  const get = async <TAnswer>(url: string): Promise<TAnswer> => {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
      // such as an organization's account without a OneDrive
      const { error } = (await response.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      throw new Error(error?.message ?? `OneDrive answered ${response.status}`);
    }
    return response.json() as Promise<TAnswer>;
  };

  const itemsOf = async (folderId?: string) => {
    const items: IGraphItem[] = [];
    const folder = folderId ? `items/${folderId}` : 'root';
    let next: string | undefined =
      `${graph}/me/drive/${folder}/children?$select=id,name,folder&$top=200`;
    while (next) {
      const page: IGraphPage = await get<IGraphPage>(next);
      items.push(...page.value);
      next = page['@odata.nextLink'];
    }
    return items;
  };

  const download = async (id: string) => {
    const item = await get<IGraphItem>(
      `${graph}/me/drive/items/${id}?$select=id,@microsoft.graph.downloadUrl`
    );
    const url = item['@microsoft.graph.downloadUrl'];
    if (!url) throw new Error('OneDrive gave no address for this file');
    const response = await fetch(url);
    if (!response.ok) throw new Error(`OneDrive answered ${response.status}`);
    return response.blob();
  };

  const filesIn = async (
    folderId: string,
    parent = ''
  ): Promise<IStoryDriveFile[]> => {
    const files: IStoryDriveFile[] = [];
    for (const { id, name, folder } of await itemsOf(folderId)) {
      if (folder) files.push(...(await filesIn(id, `${parent}${name}/`)));
      else
        files.push({ path: `${parent}${name}`, download: () => download(id) });
    }
    return files;
  };

  return {
    connect: async () => {
      // before any wait, or the browser takes it for an unwanted window
      const popup = window.open('', 'one-drive', 'width=520,height=680');
      if (!popup) throw new Error('The browser blocked the sign-in window');
      const [verifier, state] = [randomText(), randomText()];
      const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(verifier)
      );
      const answer = signInAnswer(state);
      popup.location.href = `${login}/authorize?${new URLSearchParams({
        client_id: clientId,
        response_type: 'code',
        redirect_uri: redirectUri,
        scope,
        state,
        code_challenge: base64Url(new Uint8Array(digest)),
        code_challenge_method: 'S256',
        prompt: 'select_account'
      })}`;
      const given = await answer;
      const code = given.get('code');
      if (!code) {
        throw new Error(given.get('error_description') ?? 'Not signed in');
      }
      const response = await fetch(`${login}/token`, {
        method: 'POST',
        body: new URLSearchParams({
          client_id: clientId,
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
          code_verifier: verifier,
          scope
        })
      });
      const body = (await response.json()) as {
        access_token?: string;
        error_description?: string;
      };
      if (!body.access_token) {
        throw new Error(body.error_description ?? 'Not signed in');
      }
      token = body.access_token;
      const me = await get<{ mail?: string; userPrincipalName: string }>(
        `${graph}/me?$select=mail,userPrincipalName`
      );
      return me.mail ?? me.userPrincipalName;
    },
    disconnect: () => {
      giveUp?.();
      token = '';
    },
    loadItems: async (folderId) =>
      (await itemsOf(folderId))
        .map(({ id, name, folder }) => ({ id, name, isFolder: !!folder }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    loadFiles: (folderId) => filesIn(folderId)
  };
};
