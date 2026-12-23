# Stupid Quota for Thunderbird

Displays the IMAP quota of the currently viewed folder directly in Thunderbird’s toolbar. Despite it should be a basic function for an email client, despite many excellent plugins with progress bar in status bar, it seems that Mozilla have finally killed volontary to show quotas. This one has been coded with AI assistance, because it's not my main job, but I wanted to help the community.

## Features

- Toolbar button with a live progress bar icon (green / orange / red).
- Percentage label next to the button.
- Tooltip showing the account name and usage percentage.
- Detailed popup with folder name, used / limit / free space, and a colored progress bar.
- Supports English and French.

## Color thresholds

| Usage | Color |
|-------|-------|
| < 60% | Green |
| 60% – 89% | Orange |
| ≥ 90% | Red |

## Requirements

- Thunderbird 128 or later.

## Installation

1. Download the latest release from the [releases page](https://github.com/droumanet/StupidQuota/releases).
2. In Thunderbird, open the menu → Add-ons and Themes → cog icon → Install Add-on From File.
3. Select the downloaded `.xpi` file.

## Author

- **david.roumanet**
- Email: [golfy@free.fr](mailto:golfy@free.fr)
- Repository: [https://github.com/droumanet/StupidQuota](https://github.com/droumanet/StupidQuota)

## License

MIT
