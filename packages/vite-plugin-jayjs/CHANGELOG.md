# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-10-06

### Added
- Initial release of Vite plugin for automatic reactive state transformation
- AST parser for detecting `.value` state access patterns
- Automatic wrapping of reactive properties with `Values()`
- Smart detection to skip event handlers and lifecycle hooks
- Compile-time transformation for zero runtime overhead
- Source map generation for debugging
- Transformation caching for fast rebuilds
- Lifecycle management for automatic subscription cleanup
- Support for:
  - Template literals with state interpolation
  - Conditional expressions
  - Object properties (style, dataset)
  - Array transformations
  - Multiple state dependencies
  - Nested object access
- Configuration options for include/exclude patterns
- Debug mode for transformation logging
- TypeScript support with full type definitions
- Comprehensive documentation and examples

### Features
- Zero runtime overhead - all transformations at compile time
- Automatic memory management - subscriptions cleaned on unmount
- Fine-grained reactivity - only updates what changed
- Developer-friendly - write simple code, get reactive behavior
- Performance optimized - caching and efficient AST traversal

## [Unreleased]

### Planned
- Support for custom transformation rules
- Plugin hooks for advanced use cases
- Performance profiling tools
- Integration with Jay JS DevTools
- Automatic optimization suggestions
