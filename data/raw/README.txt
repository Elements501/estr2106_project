CSCI2720/ESTR2106 Course Project - CourtSide HK
@group   Group [GROUP_NO]
@members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]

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
