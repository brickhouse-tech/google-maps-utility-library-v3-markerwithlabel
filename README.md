# google-maps-utility-library-v3-markerwithlabel

MarkerWithLabel extends the Google Maps JavaScript API V3 `Marker` class.

This allows you to define markers with associated labels. If the marker is draggable, so too will be the label. A marker with a label responds to all mouse events in the same manner as a regular marker.

If you drag a marker by its label, you can cancel the drag and return the marker to its original position by pressing the `Esc` key.

## Installation

```bash
npm install google-maps-utility-library-v3-markerwithlabel
```

## Usage

### ES6 Module

```javascript
import { MarkerWithLabel } from 'google-maps-utility-library-v3-markerwithlabel';

const marker = new MarkerWithLabel({
  position: new google.maps.LatLng(37.7749, -122.4194),
  map: map,
  labelContent: 'A',
  labelAnchor: new google.maps.Point(10, 30),
  labelClass: 'marker-label',
  labelStyle: { opacity: 0.75 }
});
```

### UMD (Browser)

```html
<script src="https://unpkg.com/google-maps-utility-library-v3-markerwithlabel/dist/markerwithlabel.min.js"></script>
<script>
  const marker = new MarkerWithLabel.MarkerWithLabel({
    position: new google.maps.LatLng(37.7749, -122.4194),
    map: map,
    labelContent: 'A',
    labelClass: 'marker-label'
  });
</script>
```

## Options

All options from `google.maps.Marker` are supported, plus:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `labelContent` | string\|Node | `''` | The content of the label |
| `labelAnchor` | google.maps.Point | `(0, 0)` | Label anchor point |
| `labelClass` | string | `'markerLabels'` | CSS class for the label |
| `labelStyle` | object | `{}` | Inline CSS styles for the label |
| `labelInBackground` | boolean | `false` | Label appears behind marker |
| `labelVisible` | boolean | `true` | Label is visible |
| `raiseOnDrag` | boolean | `true` | Raise marker/label when dragged |
| `crossImage` | string | Google's cross image | URL of cross image shown during drag |
| `handCursor` | string | Google's hand cursor | URL of hand cursor during drag |

**Note:** The `optimized` option is always forced to `false` because optimized rendering is not supported by MarkerWithLabel.

## Events

In addition to all standard `google.maps.Marker` events, the following property change events are fired:

- `labelcontent_changed`
- `labelanchor_changed`
- `labelclass_changed`
- `labelstyle_changed`
- `labelvisible_changed`

## Styling

```css
.marker-label {
  color: white;
  background-color: #4285f4;
  font-family: 'Roboto', sans-serif;
  font-size: 12px;
  font-weight: bold;
  text-align: center;
  padding: 4px 8px;
  border-radius: 4px;
  white-space: nowrap;
}
```

**Note:** The following CSS properties are managed internally and should not be set:
- `position`, `overflow`, `top`, `left`, `zIndex`, `display`, `marginLeft`, `marginTop`

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

## License

Apache License 2.0
