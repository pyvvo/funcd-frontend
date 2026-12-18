import type { Meta, StoryObj } from '@storybook/react';
import CodeView from './code-view';

type Story = StoryObj<typeof CodeView>;

const meta: Meta<typeof CodeView> = {
  title: 'Molecules/CodeView',
  component: CodeView,
  parameters: { layout: 'padded' }
};

export default meta;

const code = `// An order's total, in cents, before and after tax.
export const total = (items: Item[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const withTax = (amount: number, rate: number) =>
  Math.round(amount * (1 + rate));
`;

export const _CodeView: Story = {
  args: { code }
};

export const WithMarks: Story = {
  args: {
    code,
    marks: [
      { line: 3, message: 'Unknown property quantity', color: 'red' },
      {
        line: 6,
        message: 'rate is a fraction, not a percentage',
        color: 'yellow'
      }
    ]
  }
};

export const Highlighted: Story = {
  args: { code, highlightedLine: 5 }
};

const yaml = `# A service's settings: its name, its port, and the regions it runs in.
name: orders
port: 8080
debug: false
regions:
  - eu-west
  - us-east # the backup region
limits:
  requests: 100
  timeout: "30s"
`;

const cedar = `// Owners view and edit their photos; deleting one needs a recent sign-in.
@id("owners-edit-photos")
permit (
  principal is User,
  action in [Action::"view", Action::"edit"],
  resource is Photo
)
when { resource.owner == principal };

@id("recent-sign-in-to-delete")
forbid (principal, action == Action::"delete", resource)
unless { context has recentSignIn && context.recentSignIn };
`;

export const Yaml: Story = {
  args: { code: yaml, language: 'yaml' }
};

export const Cedar: Story = {
  args: {
    code: cedar,
    language: 'cedar',
    marks: [{ line: 8, message: 'Photo has no attribute owner', color: 'red' }]
  }
};

export const Scrolling: Story = {
  args: {
    code: Array.from(
      { length: 120 },
      (_, index) => `step ${index + 1}: read the next record and check it`
    ).join('\n'),
    maxHeight: 240,
    highlightedLine: 90,
    marks: [{ line: 90, message: 'The record has no id', color: 'red' }]
  }
};
