# @jay-js/vite-plugin-hmr

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-12-12

### Added
- Initial release of Jay JS HMR plugin for Vite
- Hot Module Replacement support for Jay JS components
- State preservation during component updates
- Scroll position preservation option
- Integration with Jay JS lifecycle hooks (onmount/onunmount)
- Automatic component detection based on Jay JS patterns
- Configurable logging levels
- Support for form input state preservation
- Global state integration with Jay JS State system
- Component registry for tracking mounted components
- Error handling with fallback to page reload
- TypeScript definitions and type safety
- Comprehensive documentation and examples

### Features
- Detects Jay JS components automatically
- Preserves component state across HMR updates  
- Maintains scroll position during updates (optional)
- Integrates with onmount/onunmount lifecycle hooks
- Captures and restores form input values
- Provides detailed logging for debugging
- Handles component replacement with DOM reconciliation
- Supports include/exclude file patterns
- Works with existing @jay-js/static plugin

### Technical Implementation
- Vite plugin with transform and handleHotUpdate hooks
- Runtime injection for HMR functionality
- Component registry system for tracking mounted components
- State capture/restore mechanism for Jay JS State objects
- DOM element replacement with lifecycle preservation
- Global state integration via window.__jayjs_state__
- Error boundaries for graceful HMR failure handling