import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // JSX supported: the nav anchor already lays out children in a flex row.
      title: (
        <>
          <img
            src="/sacri_icon.png"
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0 rounded-sm object-contain"
          />
          <span>{appName}</span>
        </>
      ),
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
