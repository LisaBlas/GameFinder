#!/usr/bin/env python3
"""One-time OAuth login for scripts/gsc-report.py (read-only scopes).

The VPS has no browser, so use an ssh tunnel from your PC:
    ssh -i <key> -L 8085:localhost:8085 root@<vps>
then on the VPS:
    ~/venvs/gsc/bin/python scripts/gsc-login.py
Open the printed URL in the browser on your PC and approve. Google redirects to
localhost:8085, which the tunnel forwards back here. The refresh token is saved
to ~/secrets/gsc-token.json (chmod 600). Nothing is printed except the URL.
"""
import os

from google_auth_oauthlib.flow import InstalledAppFlow

CLIENT = os.environ.get("GSC_OAUTH_CLIENT", os.path.expanduser("~/secrets/gsc-oauth-client.json"))
TOKEN = os.environ.get("GSC_TOKEN_FILE", os.path.expanduser("~/secrets/gsc-token.json"))
SCOPES = [
    "https://www.googleapis.com/auth/webmasters.readonly",
    "https://www.googleapis.com/auth/analytics.readonly",
]
PORT = 8085


def main():
    flow = InstalledAppFlow.from_client_secrets_file(CLIENT, SCOPES)
    creds = flow.run_local_server(
        host="localhost", port=PORT, open_browser=False,
        access_type="offline", prompt="consent",
        authorization_prompt_message="Open this URL in your PC browser:\n{url}\n",
        success_message="Login done. You can close this tab.",
    )
    fd = os.open(TOKEN, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        f.write(creds.to_json())
    os.chmod(TOKEN, 0o600)
    print(f"Token saved to {TOKEN}")


if __name__ == "__main__":
    main()
