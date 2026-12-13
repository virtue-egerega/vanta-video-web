import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { createElement } from 'react'

afterEach(() => cleanup())

// Vite imports images as URL strings, not Next's { src, width, height } objects,
// so render next/image as a plain <img> in tests.
vi.mock('next/image', () => ({
  default: ({ src, alt, className }: { src: string | { src: string }; alt: string; className?: string }) =>
    createElement('img', { src: typeof src === 'string' ? src : src.src, alt, className }),
}))
