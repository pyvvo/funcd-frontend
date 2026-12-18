import { Box, BoxProps, MantineColor, ScrollArea, Text } from '@mantine/core';
import { FC, Fragment, useEffect, useRef } from 'react';
import styles from './code-view.module.css';
import { CodeLanguageType, tokenize } from './code-view.util';

export interface ICodeMark {
  line: number;
  message: string;
  color?: MantineColor;
}

export interface ICodeView extends BoxProps {
  code: string;
  language?: CodeLanguageType;
  marks?: ICodeMark[];
  highlightedLine?: number;
  maxHeight?: number | string;
}

const markColor = (color: MantineColor = 'red') =>
  `var(--mantine-color-${color}-6)`;

// Text with its line numbers, colored by its language when it has one: a marked line is tinted, with its messages
// under it, and the highlighted line scrolls into view.
const CodeView: FC<ICodeView> = (props) => {
  const {
    code,
    language,
    marks = [],
    highlightedLine,
    maxHeight,
    ...rest
  } = props;
  const lineRefs = useRef(new Map<number, HTMLDivElement>());

  useEffect(() => {
    if (highlightedLine === undefined) return;
    lineRefs.current.get(highlightedLine)?.scrollIntoView({ block: 'nearest' });
  }, [highlightedLine]);

  const lines = code.replace(/\n$/, '').split('\n');
  const numberWidth = `${String(lines.length).length}ch`;

  return (
    <Box
      className={styles.root}
      style={{ '--code-number-width': numberWidth }}
      {...rest}>
      <ScrollArea.Autosize mah={maxHeight}>
        <Box className={styles.lines}>
          {lines.map((text, index) => {
            const line = index + 1;
            const lineMarks = marks.filter((mark) => mark.line === line);
            return (
              <Fragment key={line}>
                <Box
                  ref={(element: HTMLDivElement | null) => {
                    if (element) lineRefs.current.set(line, element);
                    else lineRefs.current.delete(line);
                  }}
                  className={styles.line}
                  mod={{
                    highlighted: line === highlightedLine,
                    marked: lineMarks.length > 0
                  }}
                  style={{
                    '--code-mark-color': markColor(lineMarks[0]?.color)
                  }}>
                  <span className={styles.number}>{line}</span>
                  <span className={styles.text}>
                    {language
                      ? tokenize(text, language).map((token, position) => (
                          <span
                            key={position}
                            className={styles.token}
                            data-token={token.kind}>
                            {token.text}
                          </span>
                        ))
                      : text}
                  </span>
                </Box>
                {lineMarks.map((mark) => (
                  <Box
                    key={mark.message}
                    className={styles.mark}
                    style={{ '--code-mark-color': markColor(mark.color) }}>
                    <Text size="xs" className={styles.message}>
                      {mark.message}
                    </Text>
                  </Box>
                ))}
              </Fragment>
            );
          })}
        </Box>
      </ScrollArea.Autosize>
    </Box>
  );
};

export default CodeView;
