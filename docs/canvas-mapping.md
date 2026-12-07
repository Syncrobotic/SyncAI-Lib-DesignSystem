# Design canvas → code

| Canvas board                                                             | In this repo                                                                                               | Status                                                        |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Style guideline: colours and values                                      | `registry/syncrobotic/styles/syncrobotic-theme.css`                                                        | Done                                                          |
| Status marking                                                           | `status-glyph`, `status-eyebrow`                                                                           | Done                                                          |
| Error handling rules (timing)                                            | Component defaults: long press 2000 ms, slide threshold 85%, spring-back 200 ms, spinner only after 300 ms | Done (`spinner`)                                              |
| Components: shell → dynamic island                                       | `island` (`Island`, `IslandNotice`)                                                                        | Done; the content of each zone's panel is composed by the app |
| Components: shell → dock                                                 | `dock` (`Dock`, `DockActions`, `DockNav`)                                                                  | Done                                                          |
| Components: shell → emergency stop                                       | `stop-button`, `slide-to-release`                                                                          | Done                                                          |
| State machines: emergency stop, dock, dynamic island                     | One story per state in `stories/`                                                                          | Done                                                          |
| Components: data → grouped list                                          | `list`                                                                                                     | Done                                                          |
| Components: data → loading                                               | `skeleton`                                                                                                 | Done                                                          |
| Components: actions and input → button, segmented control, switch, input | `registry/syncrobotic/ui/` on Radix UI, restyled to the system's radius, heights and selected state        | Done                                                          |
| State machines: button, switch, input                                    | `stories/actions`, `stories/inputs`                                                                        | Done                                                          |
| Robot state machine (17 states)                                          | Full-screen stories                                                                                        | To do                                                         |
| 3D point cloud map                                                       | `point-cloud` (WebGL2, no library)                                                                         | Done                                                          |

## Differences from the canvas

- The tray edge is its own token, `--edge` (Tailwind: `ring-edge`), separate from the focus ring's `--ring`.
- Added `animate-breath` (the whole skeleton breathes over 1.2 s), turned off under reduced motion.
- Default copy is English. Every string can be replaced through props.
