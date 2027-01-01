import { Box, UnstyledButton } from '@mantine/core';
import { FC, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import DropIndicator, { IDropMotion, IPlace } from './drop-indicator';
import styles from './drop.module.css';

export interface IDropChoice {
  value: string;
  label: string;
  icon?: ReactNode;
  /** The icon alone, with the label as its name */
  isIconOnly?: boolean;
}

interface IDropChoices {
  label: string;
  choices: IDropChoice[];
  value: string;
  onChange: (value: string) => void;
  motion: IDropMotion;
  /** Every choice takes the same share of the width */
  isEven?: boolean;
}

// Choices on one line, tabs or segments, whose active one is marked by a drop.
const DropChoices: FC<IDropChoices> = (props) => {
  const { label, choices, value, onChange, motion, isEven } = props;
  const list = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<IPlace | null>(null);

  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return undefined;
    const measure = () => {
      const active = element.querySelector<HTMLElement>('[data-active]');
      if (!active) return;
      const { offsetLeft: x, offsetWidth: width } = active;
      setPlace((last) =>
        last?.x === x && last.width === width ? last : { x, width }
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [value, choices]);

  return (
    <Box
      ref={list}
      role="radiogroup"
      aria-label={label}
      className={styles.choices}
      mod={{ even: isEven }}>
      <DropIndicator place={place} height={36} motion={motion} />
      {choices.map((choice) => (
        <UnstyledButton
          key={choice.value}
          role="radio"
          aria-checked={choice.value === value}
          aria-label={choice.label}
          className={styles.choice}
          mod={{ active: choice.value === value }}
          onClick={() => onChange(choice.value)}>
          {choice.icon}
          {!choice.isIconOnly && choice.label}
        </UnstyledButton>
      ))}
    </Box>
  );
};

export default DropChoices;
