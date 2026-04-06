"""Middleware for Orbix LMS.

The SchoolMiddleware was removed because JWT authentication runs during
DRF view dispatch, not at the middleware layer. ``request.school`` was
always None for JWT-authenticated requests. Views already reference
``request.user.school`` directly, making the middleware dead code.
"""
