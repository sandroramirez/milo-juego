#!/bin/bash
# tira.sh salida caso1 caso2...: junta las capturas clave de varios casos
o=$1;shift;cd /tmp;Z="";k=0;for q in "$@";do L="";n=0;for f in 1intro5.8 1intro13 402.0 404.0 6fin2.2 6fin5 6fin8.4 6fin11.4 6fin14 6fin18 6fin23.6 7panel;do [ -f cs_${q}_$f.png ]&&{ L="$L -i cs_${q}_$f.png";n=$((n+1));};done;ffmpeg -v error -y $L -filter_complex "hstack=$n,scale=2400:-1" z_$q.png;Z="$Z -i z_$q.png";k=$((k+1));done;ffmpeg -v error -y $Z -filter_complex vstack=$k $o
