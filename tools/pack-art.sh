#!/bin/bash
set -eu
for a in 1 2 3;do for j in 0 1 2 3;do
 n=$(( (a-1)*4+j+1 ));if [ "$n" = 12 ];then n=13;fi
 convert concepts/atlas$a.png -crop 820x455+$((8+j%2*836))+$((8+j/2*471)) +repage -quality 91 assets/bg$n.webp &
done; wait;done
convert concepts/title-scenery.png -quality 89 assets/bg12.webp
