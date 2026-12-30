import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { SidebarSectionView } from "./sidebar-section";
import type { SidebarRowPlacement } from "./types";

vi.mock("./model-provider", () => ({ useSidebarModelStores: () => ({}) }));
vi.mock("./sidebar-workspace-row", () => ({
  SidebarWorkspaceRow: ({ row }: { row: SidebarRowPlacement }) => <span>{row.key}</span>,
}));
vi.mock("./sidebar-drag-sequence", () => ({}));
vi.mock("./sidebar-header", () => ({}));
vi.mock("@/components/sidebar/sidebar-list-scroll", () => ({}));
vi.mock("@/components/sidebar/sidebar-section-header", () => ({
  SidebarSectionBody: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("@/components/sidebar/sidebar-group-header", () => ({ sidebarGroupStyles: {} }));
vi.mock("@/components/sidebar/sidebar-group-link", () => ({}));
vi.mock("@/components/sidebar/empty-states", () => ({}));
vi.mock("@/components/sidebar-agent-list-skeleton", () => ({}));
vi.mock("@/sidebar-selection", () => ({}));
vi.mock("expo-router", () => ({}));
vi.mock("react-native", () => ({
  Platform: { OS: "android", select: () => undefined },
  View: ({ children }: { children: ReactNode }) => children,
  FlatList: ({
    data,
    initialNumToRender,
    renderItem,
  }: {
    data: readonly SidebarRowPlacement[];
    initialNumToRender: number;
    renderItem: (info: { item: SidebarRowPlacement }) => ReactNode;
  }) => (
    <div data-count={data.length}>
      {data.slice(0, initialNumToRender).map((item) => (
        <div key={item.key}>{renderItem({ item })}</div>
      ))}
    </div>
  ),
}));

function renderRows(count: number) {
  const items = Array.from({ length: count }, (_, i) => ({
    key: "row-" + i,
    project: null,
    hostBadge: null,
    canPin: true,
  }));
  const props: import("./sidebar-section").SidebarSectionViewProps = {
    section: {
      key: "section",
      layout: "section",
      body: [],
      header: null,
      expandKey: null,
      orderKey: null,
      rows: { kind: "all", items, order: null, listTestID: "list" },
    },
    callbacks: {
      onToggleFold: vi.fn(),
      onToggleMore: vi.fn(),
      onReorderRows: vi.fn(),
      onReorderSections: vi.fn(),
      onToggleWorkspacePin: vi.fn(),
    },
  };
  return renderToStaticMarkup(<SidebarSectionView {...props} />);
}

it("passes the complete Android section to the list without mounting every workspace", () => {
  const html = renderRows(4874);
  expect(html).toContain('data-count="4874"');
  expect(html.match(/<span>/g)).toHaveLength(4);
  expect(html).toContain("row-0");
});
it("keeps small Android sections inline", () => {
  const html = renderRows(7);
  expect(html).not.toContain("data-count");
  expect(html.match(/<span>/g)).toHaveLength(7);
});
