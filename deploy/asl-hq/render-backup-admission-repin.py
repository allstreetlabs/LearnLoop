#!/usr/bin/env python3
"""Render one reviewed adapter-admission digest change; never install or execute it."""
import argparse,hashlib,pathlib
OLD_HELPER='fec942595cca9588a240ed31782f7463ce4d39b494b51a039dca9b6dba9544f6'
NEW_HELPER='86453a93e760ff6c040221bb0a6331ae5781d8830090391d260ac922e01e2e43'
OLD_ADAPTER=b'a839c97e69a6e1f8439191e9040b2238c63502ddb3543e7328dc2dea6e614f29'
NEW_ADAPTER=b'85cab9f00fd687a4d0523e8d602db5df0481338f75c936d8c58234694cd798a1'
def render(source):
 if hashlib.sha256(source).hexdigest()!=OLD_HELPER or source.count(OLD_ADAPTER)!=1:raise ValueError('Shared helper differs; preserve owner changes')
 candidate=source.replace(OLD_ADAPTER,NEW_ADAPTER)
 if hashlib.sha256(candidate).hexdigest()!=NEW_HELPER:raise ValueError('Candidate shared-helper digest differs')
 return candidate
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--source',required=True);p.add_argument('--destination',required=True);args=p.parse_args()
 source=pathlib.Path(args.source);target=pathlib.Path(args.destination)
 if not source.is_absolute() or not target.is_absolute():raise SystemExit('Choose absolute source and new destination')
 data=render(source.read_bytes())
 with target.open('xb') as f:f.write(data)
 target.chmod(0o600)
 print('Reviewed one-digest helper candidate rendered; not installed.')
