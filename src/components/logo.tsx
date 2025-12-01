import Image from 'next/image';
import type { ComponentProps } from 'react';

export function Logo(props: Partial<ComponentProps<typeof Image>>) {
  const { className, ...rest } = props;
  return (
    <Image
      src="https://i.ibb.co/VYMw1k11/Chat-GPT-Image-Dec-1-2025-12-52-24-PM.png"
      alt="XAFest Logo"
      width={32}
      height={32}
      className={className}
      {...rest}
    />
  );
}
