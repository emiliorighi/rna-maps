#!/bin/sh
# nginx resolves the CRG upstream at request time, so it needs a resolver. Use whatever this container
# was given (Docker's embedded DNS on user-defined networks such as `monstre`, the host's on the default bridge).
ns=$(awk '/^nameserver/ { print $2; exit }' /etc/resolv.conf)
case "$ns" in *:*) ns="[$ns]" ;; esac
echo "resolver ${ns:-127.0.0.11} valid=30s ipv6=off;" > /etc/nginx/conf.d/00-resolver.conf
