import { MarkerWithLabel } from '../src/markerwithlabel.js';
import { jest } from '@jest/globals';

describe('MarkerWithLabel', () => {
  let mapDiv;
  let map;

  beforeEach(() => {
    mapDiv = document.createElement('div');
    mapDiv.style.width = '800px';
    mapDiv.style.height = '600px';
    document.body.appendChild(mapDiv);
    map = new google.maps.Map(mapDiv, {
      center: new google.maps.LatLng(37.7749, -122.4194),
      zoom: 12
    });
  });

  afterEach(() => {
    document.body.removeChild(mapDiv);
  });

  describe('constructor', () => {
    it('should create a MarkerWithLabel with default options', () => {
      const marker = new MarkerWithLabel();
      
      expect(marker.get('labelContent')).toBe('');
      expect(marker.get('labelClass')).toBe('markerLabels');
      expect(marker.get('labelVisible')).toBe(true);
      expect(marker.get('raiseOnDrag')).toBe(true);
    });

    it('should create a MarkerWithLabel with custom options', () => {
      const position = new google.maps.LatLng(37.7749, -122.4194);
      const marker = new MarkerWithLabel({
        position: position,
        labelContent: 'Test Label',
        labelClass: 'custom-label',
        labelAnchor: new google.maps.Point(25, 0),
        labelVisible: false
      });

      expect(marker.get('labelContent')).toBe('Test Label');
      expect(marker.get('labelClass')).toBe('custom-label');
      expect(marker.get('labelVisible')).toBe(false);
    });

    it('should set optimized to false always', () => {
      const marker = new MarkerWithLabel({ optimized: true });
      // Optimized should be forced to false
      expect(marker.options.optimized).toBe(false);
    });

    it('should use default cross image and hand cursor', () => {
      const marker = new MarkerWithLabel();
      expect(marker.options.crossImage).toContain('maps.gstatic.com');
      expect(marker.options.handCursor).toContain('maps.gstatic.com');
    });

    it('should allow custom cross image and hand cursor', () => {
      const marker = new MarkerWithLabel({
        crossImage: 'http://example.com/cross.png',
        handCursor: 'http://example.com/hand.cur'
      });
      expect(marker.options.crossImage).toBe('http://example.com/cross.png');
      expect(marker.options.handCursor).toBe('http://example.com/hand.cur');
    });
  });

  describe('label property', () => {
    it('should have a label property of type MarkerLabel_', () => {
      const marker = new MarkerWithLabel();
      expect(marker.label).toBeDefined();
      expect(marker.label.marker_).toBe(marker);
    });
  });

  describe('setMap', () => {
    it('should set the map on both marker and label', () => {
      const marker = new MarkerWithLabel();
      
      // Spy on label.setMap
      const labelSetMapSpy = jest.spyOn(marker.label, 'setMap');
      
      marker.setMap(map);
      
      expect(marker.getMap()).toBe(map);
      expect(labelSetMapSpy).toHaveBeenCalledWith(map);
    });

    it('should remove marker and label when setting map to null', () => {
      const marker = new MarkerWithLabel();
      marker.setMap(map);
      
      const labelSetMapSpy = jest.spyOn(marker.label, 'setMap');
      marker.setMap(null);
      
      expect(marker.getMap()).toBeNull();
      expect(labelSetMapSpy).toHaveBeenCalledWith(null);
    });
  });

  describe('position', () => {
    it('should get and set position', () => {
      const marker = new MarkerWithLabel();
      const newPosition = new google.maps.LatLng(40.7128, -74.0060);
      
      marker.setPosition(newPosition);
      
      expect(marker.getPosition().lat()).toBe(40.7128);
      expect(marker.getPosition().lng()).toBe(-74.0060);
    });
  });

  describe('class inheritance', () => {
    it('should be an instance of google.maps.Marker', () => {
      const marker = new MarkerWithLabel();
      expect(marker).toBeInstanceOf(google.maps.Marker);
    });
  });

  describe('draggable behavior', () => {
    it('should default to not draggable', () => {
      const marker = new MarkerWithLabel();
      expect(marker.getDraggable()).toBe(false);
    });

    it('should be draggable when specified', () => {
      const marker = new MarkerWithLabel({ draggable: true });
      expect(marker.getDraggable()).toBe(true);
    });
  });

  describe('clickable behavior', () => {
    it('should default to clickable', () => {
      const marker = new MarkerWithLabel();
      expect(marker.getClickable()).toBe(true);
    });

    it('should not be clickable when specified', () => {
      const marker = new MarkerWithLabel({ clickable: false });
      expect(marker.getClickable()).toBe(false);
    });
  });

  describe('labelInBackground option', () => {
    it('should default to false', () => {
      const marker = new MarkerWithLabel();
      expect(marker.get('labelInBackground')).toBe(false);
    });

    it('should be settable to true', () => {
      const marker = new MarkerWithLabel({ labelInBackground: true });
      expect(marker.get('labelInBackground')).toBe(true);
    });
  });
});
