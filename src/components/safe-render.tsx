"use client";

import React from "react";

type Props = { fallback: React.ReactNode; children: React.ReactNode; name?: string };
type State = { hasError: boolean };

export class SafeRender extends React.Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    // Keep the rest of the page interactive if a chart/figure fails on a device.
    console.error(`[SafeRender] ${this.props.name || "component"} failed`, error);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
