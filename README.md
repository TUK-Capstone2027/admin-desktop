# admin-desktop

정책, 사전, 기밀 문서를 관리하는 관리자 데스크톱 앱입니다. admin-api(8081)를 호출하고, Electron과 React, TypeScript(electron-vite)로 만듭니다.

## 필요한 것

- Node.js 24 이상: 24 또는 26 LTS를 씁니다. CI는 24로 검사합니다(`.nvmrc`).
  - 확인: `node -v`
- VS Code: 레포를 열면 추천 확장(ESLint, Prettier) 설치 알림이 뜹니다. 설치하면 저장할 때 코드 모양이 자동으로 정리됩니다.
- gateway-server의 admin-api: 화면에서 API를 부를 때만 필요합니다. 앱을 띄워 보기만 할 때는 없어도 됩니다.

## 처음 한 번

```powershell
npm ci
cp .env.example .env
```

- `npm ci`는 `package-lock.json`에 적힌 버전 그대로 설치합니다. 처음 설치할 때와 다른 팀원이 패키지를 바꾼 PR이 머지된 뒤에 씁니다.
- 설치 중에 Electron 실행 파일을 내려받아서 처음에는 시간이 걸립니다.
- 로컬에서는 `.env` 값을 바꾸지 않아도 됩니다.

## 실행

```powershell
npm run dev
```

- Electron 창이 뜹니다. 화면 코드(`src/renderer`)는 저장하면 바로 반영됩니다.
- `src/main`, `src/preload` 코드를 고친 뒤에는 창을 닫고 다시 실행합니다.
- 화면 개발 서버는 5174 포트를 씁니다(chat-web은 5173).
- `F12`로 개발자 도구를 엽니다.

## 검사와 빌드

| 명령                     | 내용                             |
| ------------------------ | -------------------------------- |
| `npm run lint`           | ESLint 검사                      |
| `npm run format`         | Prettier로 코드 모양 정리        |
| `npx prettier --check .` | 코드 모양 검사만, 파일은 안 바꿈 |
| `npm run typecheck`      | 타입 검사                        |
| `npm run build`          | 타입 검사 후 `out` 폴더에 빌드   |

- CI(build)는 lint, Prettier 검사, build를 차례로 검사합니다. 모두 통과해야 PR을 머지할 수 있습니다.
- Prettier 검사에서 실패하면 `npm run format`을 실행하고 다시 커밋합니다.
- 설치 파일을 만드는 `build:win` 같은 명령은 지금 쓰지 않습니다. 패키징 설정은 배포 방식을 정할 때 바꿉니다.

## 폴더 구조

| 경로                          | 역할                                        |
| ----------------------------- | ------------------------------------------- |
| `src/main`                    | Electron 메인 프로세스 (창 만들기, OS 기능) |
| `src/preload`                 | 화면에 열어 줄 기능 (contextBridge)         |
| `src/renderer/index.html`     | 화면 HTML과 CSP 설정                        |
| `src/renderer/src/pages`      | 화면(페이지)                                |
| `src/renderer/src/components` | 여러 화면이 같이 쓰는 컴포넌트              |
| `src/renderer/src/api`        | admin-api 호출 (주소는 `config.ts`)         |
| `src/renderer/src/assets`     | CSS, 이미지                                 |

- import 경로의 `@renderer`는 `src/renderer/src`를 가리킵니다. 예: `@renderer/api/config`
- Electron 구조와 IPC 사용법은 [electron-vite 문서](https://electron-vite.org)를 참고합니다.

## admin-api 호출

- 주소는 `src/renderer/src/api/config.ts`의 `ADMIN_API_BASE_URL`(기본값 `http://localhost:8081/api/admin/v1`)을 씁니다.
- 주소를 바꾸려면 `.env`의 `VITE_ADMIN_API_URL`만 바꾸고 `npm run dev`를 다시 실행합니다. `index.html`의 CSP(`connect-src`)에도 같은 주소가 자동으로 들어갑니다.
- `VITE_`로 시작하는 값은 빌드 결과에 그대로 들어갑니다. API 키 같은 비밀값은 넣지 않습니다.
- JSON은 camelCase이고, 에러는 `{"code": "...", "message": "..."}` 형식입니다.
- admin-api에는 아직 CORS 설정이 없습니다. 처음 API를 연결할 때 admin-api에서 `http://localhost:5174`를 허용해야 합니다.

## 패키지 추가

- `npm install 패키지이름`으로 설치하고, 바뀐 `package.json`과 `package-lock.json`을 같이 커밋합니다.
- 화면에서 쓰는 패키지는 react, react-dom처럼 `npm install -D 패키지이름`으로 `devDependencies`에 넣습니다. 화면 코드는 빌드할 때 하나로 묶이기 때문입니다.

## 문제가 생기면

| 증상                                                                    | 원인과 해결                                                                                               |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Port 5174 is already in use`                                           | 다른 프로그램이 5174 포트를 쓰고 있습니다. 그 프로그램을 끄고 다시 실행합니다                             |
| 개발자 도구 콘솔에 `Content Security Policy` 에러                       | 허용하지 않은 주소를 호출했습니다. `VITE_ADMIN_API_URL`을 확인하고 `npm run dev`를 다시 실행합니다        |
| 개발자 도구 콘솔에 `CORS policy` 에러                                   | admin-api가 `http://localhost:5174`를 허용하지 않았습니다. admin-api의 CORS 설정이 필요합니다             |
| `npm ci`가 `package.json and package-lock.json are in sync` 에러로 멈춤 | `package.json`만 바뀌고 lock 파일이 커밋되지 않았습니다. 패키지를 추가한 사람이 lock 파일을 같이 올립니다 |
| `npm ci` 중 Electron 내려받기 실패                                      | 네트워크 문제입니다. 다시 실행하고, 계속 실패하면 다른 네트워크에서 설치합니다                            |
