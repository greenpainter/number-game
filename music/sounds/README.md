# 악기 녹음 출처

이 폴더의 여섯 음원은 모두 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 공개된 녹음을 사용했습니다. 소리 앞의 여백을 줄이고, 음량과 일부 음정을 조정한 뒤 끝부분에 페이드아웃을 넣었습니다. 악기별로 여러 음을 일정한 간격으로 묶어 32 kHz 모노 MP3로 저장했습니다.

| 파일 | 녹음 및 출처 | 한 음의 간격 |
| --- | --- | --- |
| `drums.mp3` | Versilian Studios의 Virtuosity Drums, Austin McMahon 연주. [Audizer의 Virtuosity Jazz 믹스](https://audizer.com/free-drum-kits/acoustic/) | 2.5초 |
| `percussion.mp3` | [Audizer의 Virtuosity Percussion 믹스](https://audizer.com/free-drum-kits/acoustic/), Versilian Studios | 2초 |
| `piano.mp3` | [VS Chamber Orchestra Community Edition](https://github.com/sgossner/VSCO-2-CE)의 Upright Piano, 두 번째 강도 | 4초 |
| `harp.mp3` | 같은 라이브러리의 Harp, mezzo forte | 2.5초 |
| `marimba.mp3` | 같은 라이브러리의 Marimba, Outrigger | 1.5초 |
| `guitar.mp3` | [FreePats의 Spanish Classical Guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html), Roberto, 2019-06-18 버전 | 2.5초 |

VS Chamber Orchestra Community Edition은 Sam Gossner와 Simon Dalzell이 녹음하고 Elan Hickler/Soundemote가 샘플을 편집했습니다. 각 파일의 음 순서는 [audio.js](../audio.js)의 `banks`에 있습니다. 손뼉, 전자피아노, 오르간, 핸드벨, 칼림바, 메트로놈은 웹 오디오로 직접 합성합니다.
