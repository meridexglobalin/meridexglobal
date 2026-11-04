import { queryOptions } from "@tanstack/react-query";
import {
  getHomeContent,
  getListContent,
  getPage,
  getProduct,
  getProducts,
  getSiteChrome,
} from "./content.functions";

const STALE = 30_000;

export const siteChromeQuery = () =>
  queryOptions({ queryKey: ["site", "chrome"], queryFn: () => getSiteChrome(), staleTime: STALE });

export const homeQuery = () =>
  queryOptions({ queryKey: ["site", "home"], queryFn: () => getHomeContent(), staleTime: STALE });

export const productsQuery = () =>
  queryOptions({ queryKey: ["site", "products"], queryFn: () => getProducts(), staleTime: STALE });

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["site", "product", slug],
    queryFn: () => getProduct({ data: { slug } }),
    staleTime: STALE,
  });

export const pageQuery = (slug: string) =>
  queryOptions({
    queryKey: ["site", "page", slug],
    queryFn: () => getPage({ data: { slug } }),
    staleTime: STALE,
  });

export const listContentQuery = () =>
  queryOptions({ queryKey: ["site", "lists"], queryFn: () => getListContent(), staleTime: STALE });
