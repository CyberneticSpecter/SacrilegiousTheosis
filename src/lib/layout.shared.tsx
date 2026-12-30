import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig, homeUrl, withBase } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // Point at this site's home (base-prefixed), not the fumadocs default
      // of '/', which escapes to the domain root on GitHub Pages.
      url: homeUrl,
      // JSX supported: the nav anchor already lays out children in a flex row.
      title: (
        <>
          <img
            src={withBase('sacri_icon.png')}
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
