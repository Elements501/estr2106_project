CSCI2720/ESTR2106 Course Project - CourtSide HK
@group   Group 20
@members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)

Put the two raw dataset files in this folder (any file names; they are auto-detected):

1. Activity feed (JSON, English):
   https://data.gov.hk/en-data/dataset/hk-lcsd-prog-smartplay-prog
   direct download: https://data.smartplay.lcsd.gov.hk/rest/cms/api/v1/publ/contents/open-data/activity-prog/file
   -> save as e.g. activities.json

2. Sports Centres location data (GeoJSON):
   https://data.gov.hk/en-data/dataset/hk-lcsd-csdi-sports-centres
   (download the GeoJSON from the CSDI portal link on that page)
   -> save as e.g. sports-centres.geojson

Then from the project folder:
   npm run venues:list       (see which venues qualify)
   npm run venues:suggest    (writes data/venues.config.json - edit it to your own 10 picks)
   npm run setup             (pre-process + import into MongoDB)
