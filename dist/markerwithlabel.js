/**
 * @license
 * MarkerWithLabel - A Google Maps JavaScript API V3 MarkerWithLabel
 * https://github.com/brickhouse-tech/google-maps-utility-library-v3-markerwithlabel
 * Apache License 2.0
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.MarkerWithLabel = {}));
})(this, (function (exports) { 'use strict';

  /**
   * @fileoverview MarkerWithLabel allows you to define markers with associated labels.
   * If the marker is draggable, so too will be the label. A marker with a label responds
   * to all mouse events in the same manner as a regular marker.
   *
   * Version 1.1 adds support for the raiseOnDrag feature introduced in API V3.3.
   *
   * If you drag a marker by its label, you can cancel the drag and return the marker
   * to its original position by pressing the Esc key.
   */

  const DEFAULT_CROSS_IMAGE = 'https://maps.gstatic.com/intl/en_us/mapfiles/drag_cross_67_16.png';
  const DEFAULT_HAND_CURSOR = 'https://maps.gstatic.com/intl/en_us/mapfiles/closedhand_8_8.cur';
  const RAISE_OFFSET = 20;

  /**
   * Helper function to abort an event.
   * @param {Event} e
   * @private
   */
  const abortEvent = (e) => {
    if (e.preventDefault) {
      e.preventDefault();
    }
    e.cancelBubble = true;
    if (e.stopPropagation) {
      e.stopPropagation();
    }
  };

  /**
   * This class creates a label and associates it with a marker.
   * It is for the private use of the MarkerWithLabel class.
   * @private
   */
  class MarkerLabel_ extends google.maps.OverlayView {
    /**
     * @param {MarkerWithLabel} marker - The marker with which the label is to be associated.
     * @param {string} crossURL - The URL of the cross image.
     * @param {string} handCursorURL - The URL of the hand cursor.
     */
    constructor(marker, crossURL, handCursorURL) {
      super();
      this.marker_ = marker;
      this.handCursorURL_ = handCursorURL;

      this.labelDiv_ = document.createElement('div');
      this.labelDiv_.style.cssText = 'position: absolute; overflow: hidden;';

      // Set up the DIV for handling mouse events in the label. This DIV forms a transparent veil
      // in the "overlayMouseTarget" pane, a veil that covers just the label.
      this.eventDiv_ = document.createElement('div');
      this.eventDiv_.style.cssText = this.labelDiv_.style.cssText;

      // This is needed for proper behavior on MSIE:
      this.eventDiv_.setAttribute('onselectstart', 'return false;');
      this.eventDiv_.setAttribute('ondragstart', 'return false;');

      // Get the DIV for the "X" to be displayed when the marker is raised.
      this.crossDiv_ = MarkerLabel_.getSharedCross(crossURL);
      this.listeners_ = [];
    }

    /**
     * Returns the DIV for the cross used when dragging a marker with raiseOnDrag.
     * @param {string} crossURL - The URL of the cross image.
     * @return {HTMLElement}
     * @static
     */
    static getSharedCross(crossURL) {
      if (typeof MarkerLabel_._sharedCrossDiv === 'undefined') {
        const div = document.createElement('img');
        div.style.cssText = 'position: absolute; z-index: 1000002; display: none;';
        div.style.marginLeft = '-8px';
        div.style.marginTop = '-9px';
        div.src = crossURL;
        MarkerLabel_._sharedCrossDiv = div;
      }
      return MarkerLabel_._sharedCrossDiv;
    }

    /**
     * Adds the DIV representing the label to the DOM.
     */
    onAdd() {
      let cMouseIsDown = false;
      let cDraggingLabel = false;
      let cSavedZIndex;
      let cLatOffset, cLngOffset;
      let cIgnoreClick;
      let cRaiseEnabled;
      let cStartPosition;
      let cStartCenter;
      const cDraggingCursor = `url(${this.handCursorURL_})`;

      const stopBounce = () => {
        this.marker_.setAnimation(null);
      };

      this.getPanes().overlayImage.appendChild(this.labelDiv_);
      this.getPanes().overlayMouseTarget.appendChild(this.eventDiv_);

      // One cross is shared with all markers, so only add it once:
      if (typeof MarkerLabel_._sharedCrossProcessed === 'undefined') {
        this.getPanes().overlayImage.appendChild(this.crossDiv_);
        MarkerLabel_._sharedCrossProcessed = true;
      }

      this.listeners_ = [
        google.maps.event.addDomListener(this.eventDiv_, 'mouseover', (e) => {
          if (this.marker_.getDraggable() || this.marker_.getClickable()) {
            this.eventDiv_.style.cursor = 'pointer';
            google.maps.event.trigger(this.marker_, 'mouseover', e);
          }
        }),

        google.maps.event.addDomListener(this.eventDiv_, 'mouseout', (e) => {
          if ((this.marker_.getDraggable() || this.marker_.getClickable()) && !cDraggingLabel) {
            this.eventDiv_.style.cursor = this.marker_.getCursor();
            google.maps.event.trigger(this.marker_, 'mouseout', e);
          }
        }),

        google.maps.event.addDomListener(this.eventDiv_, 'mousedown', (e) => {
          cDraggingLabel = false;
          if (this.marker_.getDraggable()) {
            cMouseIsDown = true;
            this.eventDiv_.style.cursor = cDraggingCursor;
          }
          if (this.marker_.getDraggable() || this.marker_.getClickable()) {
            google.maps.event.trigger(this.marker_, 'mousedown', e);
            abortEvent(e); // Prevent map pan when starting a drag on a label
          }
        }),

        google.maps.event.addDomListener(document, 'mouseup', (mEvent) => {
          if (cMouseIsDown) {
            cMouseIsDown = false;
            this.eventDiv_.style.cursor = 'pointer';
            google.maps.event.trigger(this.marker_, 'mouseup', mEvent);
          }
          if (cDraggingLabel) {
            if (cRaiseEnabled) {
              // Lower the marker & label
              const position = this.getProjection().fromLatLngToDivPixel(this.marker_.getPosition());
              position.y += RAISE_OFFSET;
              this.marker_.setPosition(this.getProjection().fromDivPixelToLatLng(position));
              // This is not the same bouncing style as when the marker portion is dragged
              try {
                this.marker_.setAnimation(google.maps.Animation.BOUNCE);
                setTimeout(stopBounce, 1406);
              } catch (e) {
                // Will fail if running Google Maps API earlier than V3.3
              }
            }
            this.crossDiv_.style.display = 'none';
            this.marker_.setZIndex(cSavedZIndex);
            cIgnoreClick = true; // Set flag to ignore the click event reported after a label drag
            cDraggingLabel = false;
            mEvent.latLng = this.marker_.getPosition();
            google.maps.event.trigger(this.marker_, 'dragend', mEvent);
          }
        }),

        google.maps.event.addListener(this.marker_.getMap(), 'mousemove', (mEvent) => {
          if (cMouseIsDown) {
            if (cDraggingLabel) {
              // Change the reported location from the mouse position to the marker position
              mEvent.latLng = new google.maps.LatLng(
                mEvent.latLng.lat() - cLatOffset,
                mEvent.latLng.lng() - cLngOffset
              );
              const position = this.getProjection().fromLatLngToDivPixel(mEvent.latLng);
              if (cRaiseEnabled) {
                this.crossDiv_.style.left = position.x + 'px';
                this.crossDiv_.style.top = position.y + 'px';
                this.crossDiv_.style.display = '';
                position.y -= RAISE_OFFSET;
              }
              this.marker_.setPosition(this.getProjection().fromDivPixelToLatLng(position));
              if (cRaiseEnabled) {
                // Don't raise the veil; this hack needed to make MSIE act properly
                this.eventDiv_.style.top = (position.y + RAISE_OFFSET) + 'px';
              }
              google.maps.event.trigger(this.marker_, 'drag', mEvent);
            } else {
              // Calculate offsets from the click point to the marker position
              cLatOffset = mEvent.latLng.lat() - this.marker_.getPosition().lat();
              cLngOffset = mEvent.latLng.lng() - this.marker_.getPosition().lng();
              cSavedZIndex = this.marker_.getZIndex();
              cStartPosition = this.marker_.getPosition();
              cStartCenter = this.marker_.getMap().getCenter();
              cRaiseEnabled = this.marker_.get('raiseOnDrag');
              cDraggingLabel = true;
              this.marker_.setZIndex(1000000); // Moves the marker & label to the foreground
              mEvent.latLng = this.marker_.getPosition();
              google.maps.event.trigger(this.marker_, 'dragstart', mEvent);
            }
          }
        }),

        google.maps.event.addDomListener(document, 'keydown', (e) => {
          if (cDraggingLabel && e.keyCode === 27) {
            // Esc key
            cRaiseEnabled = false;
            this.marker_.setPosition(cStartPosition);
            this.marker_.getMap().setCenter(cStartCenter);
            google.maps.event.trigger(document, 'mouseup', e);
          }
        }),

        google.maps.event.addDomListener(this.eventDiv_, 'click', (e) => {
          if (this.marker_.getDraggable() || this.marker_.getClickable()) {
            if (cIgnoreClick) {
              // Ignore the click reported when a label drag ends
              cIgnoreClick = false;
            } else {
              google.maps.event.trigger(this.marker_, 'click', e);
              abortEvent(e); // Prevent click from being passed on to map
            }
          }
        }),

        google.maps.event.addDomListener(this.eventDiv_, 'dblclick', (e) => {
          if (this.marker_.getDraggable() || this.marker_.getClickable()) {
            google.maps.event.trigger(this.marker_, 'dblclick', e);
            abortEvent(e); // Prevent map zoom when double-clicking on a label
          }
        }),

        google.maps.event.addListener(this.marker_, 'dragstart', () => {
          if (!cDraggingLabel) {
            cRaiseEnabled = this.marker_.get('raiseOnDrag');
          }
        }),

        google.maps.event.addListener(this.marker_, 'drag', () => {
          if (!cDraggingLabel) {
            if (cRaiseEnabled) {
              this.setPosition(RAISE_OFFSET);
              this.labelDiv_.style.zIndex = 1000000 + (this.marker_.get('labelInBackground') ? -1 : 1);
            }
          }
        }),

        google.maps.event.addListener(this.marker_, 'dragend', () => {
          if (!cDraggingLabel && cRaiseEnabled) {
            this.setPosition(0); // Also restores z-index of label
          }
        }),

        google.maps.event.addListener(this.marker_, 'position_changed', () => {
          this.setPosition();
        }),

        google.maps.event.addListener(this.marker_, 'zindex_changed', () => {
          this.setZIndex();
        }),

        google.maps.event.addListener(this.marker_, 'visible_changed', () => {
          this.setVisible();
        }),

        google.maps.event.addListener(this.marker_, 'labelvisible_changed', () => {
          this.setVisible();
        }),

        google.maps.event.addListener(this.marker_, 'title_changed', () => {
          this.setTitle();
        }),

        google.maps.event.addListener(this.marker_, 'labelcontent_changed', () => {
          this.setContent();
        }),

        google.maps.event.addListener(this.marker_, 'labelanchor_changed', () => {
          this.setAnchor();
        }),

        google.maps.event.addListener(this.marker_, 'labelclass_changed', () => {
          this.setStyles();
        }),

        google.maps.event.addListener(this.marker_, 'labelstyle_changed', () => {
          this.setStyles();
        })
      ];
    }

    /**
     * Removes the DIV for the label from the DOM.
     */
    onRemove() {
      this.labelDiv_.parentNode.removeChild(this.labelDiv_);
      this.eventDiv_.parentNode.removeChild(this.eventDiv_);

      // Remove event listeners
      this.listeners_.forEach((listener) => {
        google.maps.event.removeListener(listener);
      });
    }

    /**
     * Draws the label on the map.
     */
    draw() {
      this.setContent();
      this.setTitle();
      this.setStyles();
    }

    /**
     * Sets the content of the label.
     */
    setContent() {
      const content = this.marker_.get('labelContent');
      if (typeof content.nodeType === 'undefined') {
        this.labelDiv_.innerHTML = content;
        this.eventDiv_.innerHTML = this.labelDiv_.innerHTML;
      } else {
        this.labelDiv_.innerHTML = '';
        this.labelDiv_.appendChild(content);
        const clonedContent = content.cloneNode(true);
        this.eventDiv_.innerHTML = '';
        this.eventDiv_.appendChild(clonedContent);
      }
    }

    /**
     * Sets the content of the tool tip for the label.
     */
    setTitle() {
      this.eventDiv_.title = this.marker_.getTitle() || '';
    }

    /**
     * Sets the style of the label.
     */
    setStyles() {
      // Apply style values from the style sheet defined in the labelClass parameter
      this.labelDiv_.className = this.marker_.get('labelClass');
      this.eventDiv_.className = this.labelDiv_.className;

      // Clear existing inline style values
      this.labelDiv_.style.cssText = '';
      this.eventDiv_.style.cssText = '';

      // Apply style values defined in the labelStyle parameter
      const labelStyle = this.marker_.get('labelStyle');
      for (const prop in labelStyle) {
        if (labelStyle.hasOwnProperty(prop)) {
          this.labelDiv_.style[prop] = labelStyle[prop];
          this.eventDiv_.style[prop] = labelStyle[prop];
        }
      }
      this.setMandatoryStyles();
    }

    /**
     * Sets the mandatory styles to the DIV representing the label.
     */
    setMandatoryStyles() {
      this.labelDiv_.style.position = 'absolute';
      this.labelDiv_.style.overflow = 'hidden';

      // Make sure the opacity setting causes the desired effect on MSIE
      if (typeof this.labelDiv_.style.opacity !== 'undefined' && this.labelDiv_.style.opacity !== '') {
        this.labelDiv_.style.MsFilter = `"progid:DXImageTransform.Microsoft.Alpha(opacity=${this.labelDiv_.style.opacity * 100})"`;
        this.labelDiv_.style.filter = `alpha(opacity=${this.labelDiv_.style.opacity * 100})`;
      }

      this.eventDiv_.style.position = this.labelDiv_.style.position;
      this.eventDiv_.style.overflow = this.labelDiv_.style.overflow;
      this.eventDiv_.style.opacity = 0.01; // Don't use 0; DIV won't be clickable on MSIE
      this.eventDiv_.style.MsFilter = '"progid:DXImageTransform.Microsoft.Alpha(opacity=1)"';
      this.eventDiv_.style.filter = 'alpha(opacity=1)';

      this.setAnchor();
      this.setPosition();
      this.setVisible();
    }

    /**
     * Sets the anchor point of the label.
     */
    setAnchor() {
      const anchor = this.marker_.get('labelAnchor');
      this.labelDiv_.style.marginLeft = -anchor.x + 'px';
      this.labelDiv_.style.marginTop = -anchor.y + 'px';
      this.eventDiv_.style.marginLeft = -anchor.x + 'px';
      this.eventDiv_.style.marginTop = -anchor.y + 'px';
    }

    /**
     * Sets the position of the label.
     * @param {number} [yOffset=0]
     */
    setPosition(yOffset = 0) {
      const position = this.getProjection().fromLatLngToDivPixel(this.marker_.getPosition());
      this.labelDiv_.style.left = Math.round(position.x) + 'px';
      this.labelDiv_.style.top = Math.round(position.y - yOffset) + 'px';
      this.eventDiv_.style.left = this.labelDiv_.style.left;
      this.eventDiv_.style.top = this.labelDiv_.style.top;
      this.setZIndex();
    }

    /**
     * Sets the z-index of the label.
     */
    setZIndex() {
      const zAdjust = this.marker_.get('labelInBackground') ? -1 : 1;
      const markerZIndex = this.marker_.getZIndex();

      if (typeof markerZIndex === 'undefined') {
        this.labelDiv_.style.zIndex = parseInt(this.labelDiv_.style.top, 10) + zAdjust;
      } else {
        this.labelDiv_.style.zIndex = markerZIndex + zAdjust;
      }
      this.eventDiv_.style.zIndex = this.labelDiv_.style.zIndex;
    }

    /**
     * Sets the visibility of the label.
     */
    setVisible() {
      if (this.marker_.get('labelVisible')) {
        this.labelDiv_.style.display = this.marker_.getVisible() ? 'block' : 'none';
      } else {
        this.labelDiv_.style.display = 'none';
      }
      this.eventDiv_.style.display = this.labelDiv_.style.display;
    }
  }

  /**
   * @typedef {Object} MarkerWithLabelOptions
   * @property {string|Node} [labelContent] - The content of the label.
   * @property {google.maps.Point} [labelAnchor] - The anchor point of the label.
   * @property {string} [labelClass="markerLabels"] - The name of the CSS class for the label.
   * @property {Object} [labelStyle] - CSS style values to be applied to the label.
   * @property {boolean} [labelInBackground=false] - Label appears in the background.
   * @property {boolean} [labelVisible=true] - The label is visible.
   * @property {boolean} [raiseOnDrag=true] - Raise the label and marker when dragged.
   * @property {boolean} [optimized=false] - Optimized rendering (forced to false).
   * @property {string} [crossImage] - The URL of the cross image for drag.
   * @property {string} [handCursor] - The URL of the hand cursor for drag.
   */

  /**
   * Creates a MarkerWithLabel with the options specified.
   */
  class MarkerWithLabel extends google.maps.Marker {
    /**
     * @param {MarkerWithLabelOptions} [opt_options] - The optional parameters.
     */
    constructor(opt_options = {}) {
      // Set default options
      opt_options.labelContent = opt_options.labelContent || '';
      opt_options.labelAnchor = opt_options.labelAnchor || new google.maps.Point(0, 0);
      opt_options.labelClass = opt_options.labelClass || 'markerLabels';
      opt_options.labelStyle = opt_options.labelStyle || {};
      opt_options.labelInBackground = opt_options.labelInBackground || false;

      if (typeof opt_options.labelVisible === 'undefined') {
        opt_options.labelVisible = true;
      }
      if (typeof opt_options.raiseOnDrag === 'undefined') {
        opt_options.raiseOnDrag = true;
      }
      if (typeof opt_options.clickable === 'undefined') {
        opt_options.clickable = true;
      }
      if (typeof opt_options.draggable === 'undefined') {
        opt_options.draggable = false;
      }
      if (typeof opt_options.optimized === 'undefined') {
        opt_options.optimized = false;
      }

      opt_options.crossImage = opt_options.crossImage || DEFAULT_CROSS_IMAGE;
      opt_options.handCursor = opt_options.handCursor || DEFAULT_HAND_CURSOR;
      opt_options.optimized = false; // Optimized rendering is not supported

      // Call the parent constructor
      super(opt_options);

      // Bind the label to the marker
      this.label = new MarkerLabel_(this, opt_options.crossImage, opt_options.handCursor);
    }

    /**
     * Overrides the standard Marker setMap function.
     * @param {google.maps.Map} theMap - The map to which the marker is to be added.
     */
    setMap(theMap) {
      // Call the inherited function
      super.setMap(theMap);

      // Then deal with the label
      this.label.setMap(theMap);
    }
  }

  exports.MarkerLabel_ = MarkerLabel_;
  exports.MarkerWithLabel = MarkerWithLabel;
  exports.default = MarkerWithLabel;

  Object.defineProperty(exports, '__esModule', { value: true });

}));
//# sourceMappingURL=markerwithlabel.js.map
