#!/bin/bash
# install imagemagick first
# sudo apt-get install imagemagick

for f in `find . -name "*.jpg"`
do
  convert $f -resize 640x480 $f.resized.jpg
done
