#!/usr/bin/env python3
"""Read-only Search Console + GA4 export for GameFinder SEO analysis.

Run with the venv outside the repo:
    ~/venvs/gsc/bin/python scripts/gsc-report.py [--days 90] [--ga4-property 123456789]

Auth: OAuth token at ~/secrets/gsc-token.json, created once by
scripts/gsc-login.py (override with GSC_TOKEN_FILE). Scopes are read-only. The
token is never printed or copied.
Output: CSV files in ~/seo-data/<date>/ (outside the repo, not committed).

Search Console data lags ~2 days, so the window ends 3 days ago.
"""
import argparse
import csv
import datetime as dt
import os
import sys

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

SITE = "sc-domain:gamefinder-app.com"
TOKEN = os.environ.get("GSC_TOKEN_FILE", os.path.expanduser("~/secrets/gsc-token.json"))
SCOPES = [
    "https://www.googleapis.com/auth/webmasters.readonly",
    "https://www.googleapis.com/auth/analytics.readonly",
]
ROW_LIMIT = 25000


def gsc_query(svc, start, end, dims, extra=None):
    """Page through a searchAnalytics query and return all rows."""
    rows, offset = [], 0
    while True:
        body = {
            "startDate": start,
            "endDate": end,
            "dimensions": dims,
            "rowLimit": ROW_LIMIT,
            "startRow": offset,
            "dataState": "final",
        }
        if extra:
            body.update(extra)
        resp = svc.searchanalytics().query(siteUrl=SITE, body=body).execute()
        batch = resp.get("rows", [])
        rows.extend(batch)
        if len(batch) < ROW_LIMIT:
            return rows
        offset += ROW_LIMIT


def write_gsc(path, dims, rows):
    with open(path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(dims + ["clicks", "impressions", "ctr", "position"])
        for r in rows:
            w.writerow(r["keys"] + [r["clicks"], r["impressions"], round(r["ctr"], 4), round(r["position"], 2)])
    print(f"  {os.path.basename(path)}: {len(rows)} rows")


def run_gsc(creds, outdir, start, end):
    svc = build("searchconsole", "v1", credentials=creds, cache_discovery=False)
    print("Search Console:")
    reports = {
        "query_page": ["query", "page"],
        "pages": ["page"],
        "queries": ["query"],
        "country": ["country"],
        "device": ["device"],
        "daily": ["date"],
        "page_daily": ["page", "date"],
    }
    for name, dims in reports.items():
        write_gsc(os.path.join(outdir, f"gsc_{name}.csv"), dims, gsc_query(svc, start, end, dims))

    # Sitemaps status (read-only).
    sm = svc.sitemaps().list(siteUrl=SITE).execute().get("sitemap", [])
    with open(os.path.join(outdir, "gsc_sitemaps.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["path", "lastDownloaded", "errors", "warnings", "submitted", "indexed"])
        for s in sm:
            contents = s.get("contents", [{}])
            w.writerow([
                s.get("path"), s.get("lastDownloaded"), s.get("errors"), s.get("warnings"),
                sum(int(c.get("submitted", 0)) for c in contents),
                sum(int(c.get("indexed", 0)) for c in contents),
            ])
    print(f"  gsc_sitemaps.csv: {len(sm)} rows")


def run_ga4(creds, outdir, prop, start, end):
    svc = build("analyticsdata", "v1beta", credentials=creds, cache_discovery=False)
    print("GA4:")

    def report(name, dims, metrics, flt=None):
        body = {
            "dateRanges": [{"startDate": start, "endDate": end}],
            "dimensions": [{"name": d} for d in dims],
            "metrics": [{"name": m} for m in metrics],
            "limit": 100000,
        }
        if flt:
            body["dimensionFilter"] = flt
        resp = svc.properties().runReport(property=f"properties/{prop}", body=body).execute()
        rows = resp.get("rows", [])
        with open(os.path.join(outdir, f"ga4_{name}.csv"), "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(dims + metrics)
            for r in rows:
                w.writerow([d["value"] for d in r["dimensionValues"]] + [m["value"] for m in r["metricValues"]])
        print(f"  ga4_{name}.csv: {len(rows)} rows")

    base_metrics = ["sessions", "engagedSessions", "engagementRate", "averageSessionDuration"]
    report("channels", ["sessionDefaultChannelGroup"], base_metrics)
    organic = {"filter": {"fieldName": "sessionDefaultChannelGroup",
                          "stringFilter": {"value": "Organic Search", "matchType": "EXACT"}}}
    report("organic_landing", ["landingPagePlusQueryString"], base_metrics + ["eventCount"], organic)
    report("organic_landing_events", ["landingPagePlusQueryString", "eventName"], ["eventCount"], organic)
    report("events", ["eventName"], ["eventCount"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=90, help="window length in days (GSC keeps 16 months)")
    ap.add_argument("--ga4-property", default=os.environ.get("GA4_PROPERTY_ID"), help="GA4 numeric property ID")
    args = ap.parse_args()

    if not os.path.exists(TOKEN):
        sys.exit(f"Token not found: {TOKEN}. Run scripts/gsc-login.py first.")
    creds = Credentials.from_authorized_user_file(TOKEN, SCOPES)
    if not creds.valid:
        creds.refresh(Request())
        with open(TOKEN, "w") as f:
            f.write(creds.to_json())
        os.chmod(TOKEN, 0o600)

    end = dt.date.today() - dt.timedelta(days=3)
    start = end - dt.timedelta(days=args.days - 1)
    outdir = os.path.expanduser(f"~/seo-data/{dt.date.today().isoformat()}")
    os.makedirs(outdir, exist_ok=True)
    os.chmod(outdir, 0o700)
    print(f"Window {start} -> {end}; output {outdir}")

    run_gsc(creds, outdir, start.isoformat(), end.isoformat())
    if args.ga4_property:
        run_ga4(creds, outdir, args.ga4_property, start.isoformat(), end.isoformat())
    else:
        print("GA4 skipped (no --ga4-property).")


if __name__ == "__main__":
    main()
