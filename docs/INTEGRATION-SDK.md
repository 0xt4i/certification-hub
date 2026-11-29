# Integration SDK

Implement an adapter by:
1. Declaring capabilities.
2. Implementing only supported capability interfaces.
3. Keeping SDK dependencies inside the provider module.
4. Returning typed, redacted results.
5. Registering the adapter.

The UI must check capabilities and hide unsupported operations.
