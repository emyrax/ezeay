import assert from "node:assert/strict";
import test from "node:test";
import { getBreakpoint, getGridColumns, getThreadsLayout } from "./responsive";
import { NAV } from "./layout";

test("mobile widths hide the sidebar", () => {
  const layout = getThreadsLayout(500);
  assert.equal(layout.showSidebar, false);
  assert.equal(layout.mode, "mobile");
});

test("tablet widths show a compact rail", () => {
  const layout = getThreadsLayout(800);
  assert.equal(layout.showSidebar, true);
  assert.equal(layout.sidebarExpanded, false);
  assert.equal(layout.mode, "twoPane");
  assert.equal(layout.sidebarWidth, NAV.sidebarWidth);
});

test("laptop widths expand the sidebar", () => {
  const layout = getThreadsLayout(1300);
  assert.equal(layout.mode, "threePane");
  assert.equal(layout.sidebarExpanded, true);
  assert.equal(layout.sidebarWidth, NAV.sidebarExpandedWidth);
  assert.equal(layout.showRightRail, true);
});

test("ultra-wide shows both rails", () => {
  const layout = getThreadsLayout(1800);
  assert.equal(layout.mode, "ultraWide");
  assert.equal(layout.showLeftRail, true);
  assert.equal(layout.showRightRail, true);
});

test("breakpoints map to the expected buckets", () => {
  assert.equal(getBreakpoint(639), "phone");
  assert.equal(getBreakpoint(640), "tablet");
  assert.equal(getBreakpoint(1024), "laptop");
  assert.equal(getBreakpoint(1440), "desktop");
});

test("grid columns respect the minimum card width", () => {
  assert.equal(getGridColumns(0, 320), 1);
  assert.equal(getGridColumns(1000, 320, 12), 3);
  assert.equal(getGridColumns(700, 320, 12), 2);
});
