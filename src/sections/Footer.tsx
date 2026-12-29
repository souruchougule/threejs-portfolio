import { SocialIcon } from "../components/SocialIcon";
import { usePortfolio } from "../context/PortfolioContext";

export const Footer = () => {
  const { data } = usePortfolio();
  const { profile, socialLinks } = data;

  return (
    <footer className="c-space flex flex-wrap items-center justify-between gap-5 border-t border-white/[0.08] pb-8 pt-7">
      <div className="text-sm text-white-500">
        &copy; {new Date().getFullYear()}{" "}
        <strong className="font-display font-semibold text-white-700">
          {profile.fullName}
        </strong>
        . All rights reserved.
      </div>

      <div className="flex gap-3">
        {socialLinks.map(({ id, name, platform, url }) => {
          const isExternal = url.startsWith("http");
          return (
            <a
              href={url}
              key={id}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noreferrer noopener" : undefined}
              title={name}
              aria-label={name}
              className="social-icon"
            >
              <SocialIcon platform={platform} className="size-5" />
            </a>
          );
        })}
      </div>
    </footer>
  );
};
