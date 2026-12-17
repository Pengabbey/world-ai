#!/bin/sh
# 下载构建所需的原始数据到 data/（运行一次即可）。数据来源与授权见 docs/DATA_SOURCES.md
set -e; mkdir -p data; B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
curl -fL $B/ne_50m_land.geojson -o data/ne_50m_land.geojson
curl -fL $B/ne_50m_lakes.geojson -o data/ne_50m_lakes.geojson
curl -fL $B/ne_10m_rivers_lake_centerlines.geojson -o data/ne_10m_rivers_lake_centerlines.geojson
pip download basemap-data==2.0.0 --no-deps -d data/_pkg
unzip -o -j data/_pkg/basemap_data-2.0.0-py3-none-any.whl 'mpl_toolkits/basemap_data/shadedrelief.jpg' -d data
