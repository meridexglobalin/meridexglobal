import { Link } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, ReactNode } from "react";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string | null | undefined;
  children: ReactNode;
  "data-status"?: string | undefined;
};

/** Link for CMS-managed destinations: internal paths use the router, external URLs open safely. */
export function SmartLink({ href, children, ...rest }: Props) {
  const target = (href || "/").trim();
  if (/^(https?:|mailto:|tel:)/i.test(target)) {
    const external = /^https?:/i.test(target);
    return (
      <a
        href={target}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  const [pathAndQuery, hash] = target.split("#");
  const [path, query] = (pathAndQuery ?? "").split("?");
  const search = query ? Object.fromEntries(new URLSearchParams(query)) : undefined;
  return (
    // CMS paths are runtime strings, so they cannot be checked against the route union.
    <Link
      to={(path || "/") as "/"}
      search={search as never}
      {...(hash ? { hash } : {})}
      {...(rest as object)}
    >
      {children}
    </Link>
  );
}
