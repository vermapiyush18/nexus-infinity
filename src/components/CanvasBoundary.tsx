'use client';

import { Component, type ReactNode } from 'react';
import { useExperience } from '@/lib/store';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/**
 * If the WebGL canvas fails to mount or a scene throws, the boundary
 * gracefully retires the immersive layer so the root can switch to the
 * editorial edition instead of leaving a dead black screen.
 */
export class CanvasBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(): void {
    try {
      useExperience.getState().setWebglOk(false);
    } catch {
      /* ignore */
    }
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
