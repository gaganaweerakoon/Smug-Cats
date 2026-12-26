# Elemental effects listening guide

Run `CHROMIUM_PATH=/usr/bin/chromium node tests/listen.cjs dist/effects.wav` to record the standalone game’s effects bus. The 44.1 kHz mono capture excludes music and ambience. Each hero launches, casts, and hits wood. The material, armor and dense collision sequences follow. The final stress test uses full effects volume. Start at a comfortable listening level.

The table comes from the mobile optimization run. Noise, subtle timing variations and browser scheduling change the samples between captures. Peaks are normalized to digital full scale.

| Seconds | Cue | Absolute peak | RMS |
| ---: | --- | ---: | ---: |
| 0.00 | Tanjiro | 0.1663 | 0.0291 |
| 1.94 | Nezuko | 0.2243 | 0.0267 |
| 3.89 | Zenitsu | 0.2714 | 0.0254 |
| 5.91 | Inosuke | 0.2263 | 0.0300 |
| 7.86 | Giyu | 0.1834 | 0.0319 |
| 9.87 | Shinobu | 0.2119 | 0.0210 |
| 11.79 | Rengoku | 0.2107 | 0.0251 |
| 13.77 | Tengen | 0.1957 | 0.0251 |
| 15.77 | Mitsuri | 0.2829 | 0.0278 |
| 17.73 | Muichiro | 0.1867 | 0.0322 |
| 19.61 | Gyomei | 0.1698 | 0.0301 |
| 21.55 | Sanemi | 0.2038 | 0.0248 |
| 23.53 | Obanai | 0.2455 | 0.0268 |
| 25.56 | bamboo | 0.1468 | 0.0102 |
| 26.74 | wood | 0.1349 | 0.0116 |
| 27.77 | reinforced | 0.1445 | 0.0136 |
| 28.93 | paper | 0.1698 | 0.0092 |
| 29.95 | clay | 0.1717 | 0.0128 |
| 31.04 | glass | 0.1221 | 0.0142 |
| 32.14 | ice | 0.1577 | 0.0141 |
| 33.19 | glacier | 0.1589 | 0.0202 |
| 34.21 | stone | 0.1408 | 0.0130 |
| 35.31 | granite | 0.1565 | 0.0166 |
| 36.34 | iron | 0.1849 | 0.0182 |
| 37.49 | steel | 0.1666 | 0.0218 |
| 38.50 | mirror | 0.1465 | 0.0165 |
| 39.59 | seal | 0.1130 | 0.0168 |
| 40.70 | crystal | 0.1517 | 0.0192 |
| 41.85 | flesh | 0.1215 | 0.0126 |
| 43.15 | barrel | 0.1528 | 0.0135 |
| 44.23 | Armor | 0.2891 | 0.0244 |
| 46.01 | Collapse | 0.5922 | 0.0840 |

The 13 launch motifs use short pitched strikes and filtered noise. Selection previews the first two notes. The heavy-hit response reverses the notes. The historical measurements below describe the superseded vocal version.

# Earlier Phase 3 voice measurements

The file revised.wav captures Chromium’s live effects output at 44.1 kHz in mono. It omits score and ambience. Cues use 70% effects volume until the final stress test at 100%. The last sequence is intentionally dense, so start at a comfortable playback volume.

Each hero launches, activates an ability and hits wood. Each material takes a strong hit and then breaks. Armor follows with a glancing hit, a broken helmet and defeat. The final stress test stacks steel impacts, glass breaks, explosions and one armor break. These are controlled calls to the game’s audio graph, separate from the campaign replay tests.

| Seconds | Cue | Absolute peak | RMS |
| ---: | --- | ---: | ---: |
| 0.00 | Tanjiro | 0.325 | 0.0517 |
| 1.89 | Nezuko | 0.279 | 0.0452 |
| 3.77 | Zenitsu | 0.340 | 0.0451 |
| 5.66 | Inosuke | 0.362 | 0.0397 |
| 7.56 | Giyu | 0.287 | 0.0485 |
| 9.47 | Shinobu | 0.290 | 0.0381 |
| 11.38 | Rengoku | 0.341 | 0.0522 |
| 13.28 | Tengen | 0.285 | 0.0446 |
| 15.16 | Mitsuri | 0.300 | 0.0531 |
| 17.06 | Muichiro | 0.322 | 0.0464 |
| 18.99 | Gyomei | 0.335 | 0.0483 |
| 20.88 | Sanemi | 0.347 | 0.0393 |
| 22.79 | Obanai | 0.341 | 0.0451 |
| 24.68 | bamboo | 0.152 | 0.0108 |
| 25.70 | wood | 0.129 | 0.0117 |
| 26.71 | reinforced | 0.137 | 0.0146 |
| 27.71 | paper | 0.170 | 0.0095 |
| 28.72 | clay | 0.148 | 0.0134 |
| 29.73 | glass | 0.166 | 0.0152 |
| 30.79 | ice | 0.149 | 0.0145 |
| 31.80 | glacier | 0.155 | 0.0206 |
| 32.80 | stone | 0.134 | 0.0135 |
| 33.82 | granite | 0.132 | 0.0166 |
| 34.83 | iron | 0.152 | 0.0193 |
| 35.84 | steel | 0.165 | 0.0218 |
| 36.86 | mirror | 0.133 | 0.0168 |
| 37.86 | seal | 0.123 | 0.0177 |
| 38.87 | crystal | 0.169 | 0.0203 |
| 39.88 | flesh | 0.113 | 0.0142 |
| 40.89 | barrel | 0.149 | 0.0140 |
| 41.90 | Armor | 0.250 | 0.0246 |
| 43.66 | Collapse | 0.565 | 0.0768 |

## Review

Nezuko’s split chirp, Inosuke’s rough, low growl and Giyu’s sustained glide stood out in playback. A lower limit on repeat vocals keeps a ricochet from becoming a sequence of squeaks. The revised ice break has a shorter, brittle attack. Granite has a lower secondary thud. The effects remain intentionally stylized and synthetic.

The original collapse stress test peaked at 1.243, above digital full scale. The revised capture stayed at or below 0.566. Peak and RMS readings refer to the effects bus. They do not characterize the summed output at every slider setting. Browser audio and touch emulation cannot verify physical speakers, a locked phone or iOS interruptions.
