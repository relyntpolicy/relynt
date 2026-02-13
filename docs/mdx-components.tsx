import { useMDXComponents as getDocsMDXComponents } from "nextra-theme-docs";
import { ApiEndpoint } from "./components/api-endpoint";

const docsComponents = getDocsMDXComponents();

export function useMDXComponents(components?: Record<string, unknown>) {
  return {
    ...docsComponents,
    ApiEndpoint,
    ...components,
  };
}
