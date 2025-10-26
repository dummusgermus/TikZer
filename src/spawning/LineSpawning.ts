import type { TikZElement } from '../types'

export interface SpawningState {
  isActive: boolean
  currentTool: string | null
  step: number
  points: { x: number; y: number }[]
  tempElement: TikZElement | null
}

export class LineSpawning {
  private state: SpawningState = {
    isActive: false,
    currentTool: null,
    step: 0,
    points: [],
    tempElement: null
  }

  private onStateChange: (state: SpawningState) => void
  private onElementCreated: (element: TikZElement) => void
  private onTempElementUpdate: (element: TikZElement | null) => void

  constructor(
    onStateChange: (state: SpawningState) => void,
    onElementCreated: (element: TikZElement) => void,
    onTempElementUpdate: (element: TikZElement | null) => void
  ) {
    this.onStateChange = onStateChange
    this.onElementCreated = onElementCreated
    this.onTempElementUpdate = onTempElementUpdate
  }

  startSpawning(tool: string) {
    this.state = {
      isActive: true,
      currentTool: tool,
      step: 0,
      points: [],
      tempElement: null
    }
    this.onStateChange(this.state)
  }

  handleClick(x: number, y: number): boolean {
    if (!this.state.isActive || this.state.currentTool !== 'line') {
      return false
    }

    if (this.state.step === 0) {
      // First point - start the line
      this.state.points.push({ x, y })
      this.state.step = 1
      this.onStateChange(this.state)
      return true
    } else {
      // Second or subsequent point - complete current segment and start next
      this.completeCurrentSegment(x, y)
      return true
    }
  }

  handleMouseMove(x: number, y: number): boolean {
    if (!this.state.isActive || this.state.currentTool !== 'line' || this.state.step === 0) {
      return false
    }

    // Update temp element with current mouse position
    if (this.state.points.length > 0) {
      // Create a temporary points array that includes the current mouse position
      const tempPoints = [...this.state.points, { x, y }]
      const tempElement = {
        id: `temp_element_${Date.now()}`,
        name: 'temp',
        type: 'polyline' as const,
        x: tempPoints[0].x,
        y: tempPoints[0].y,
        properties: {
          points: tempPoints,
          stroke: '#000000',
          strokeWidth: 0.4
        }
      }
      this.state.tempElement = tempElement
      this.onTempElementUpdate(tempElement)
    }

    return true
  }

  handleKeyDown(key: string): boolean {
    if (!this.state.isActive || this.state.currentTool !== 'line') {
      return false
    }

    if (key === 'Enter' && this.state.step > 0) {
      this.completeLine()
      return true
    }

    if (key === 'Escape') {
      this.cancelSpawning()
      return true
    }

    return false
  }

  private completeCurrentSegment(x: number, y: number) {
    // Add the new point to the polyline
    this.state.points.push({ x, y })
    
    // Update temp element to show the current polyline
    this.updateTempPolyline()
    
    this.onStateChange(this.state)
  }


  private updateTempPolyline() {
    if (this.state.points.length < 2) {
      this.state.tempElement = null
      this.onTempElementUpdate(null)
      return
    }

    const tempElement = this.createTempPolyline()
    this.state.tempElement = tempElement
    this.onTempElementUpdate(tempElement)
  }



  private createTempPolyline(): TikZElement {
    return {
      id: `temp_element_${Date.now()}`,
      name: 'temp',
      type: 'polyline',
      x: this.state.points[0].x,
      y: this.state.points[0].y,
      properties: {
        points: this.state.points,
        stroke: '#000000',
        strokeWidth: 0.4
      }
    }
  }

  private createPolylineElement(): TikZElement {
    return {
      id: `element_${Date.now()}`,
      name: 'polyline 1', // This will be updated by the editor
      type: 'polyline',
      x: this.state.points[0].x,
      y: this.state.points[0].y,
      properties: {
        points: [...this.state.points], // Create a copy of the points array
        stroke: '#000000',
        strokeWidth: 0.4
      }
    }
  }

  private completeLine() {
    // Create the final polyline element if we have at least 2 points
    if (this.state.points.length >= 2) {
      const polylineElement = this.createPolylineElement()
      this.onElementCreated(polylineElement)
    }
    
    // Clear temp element
    this.onTempElementUpdate(null)
    
    // Reset state and deactivate spawning
    this.state = {
      isActive: false,
      currentTool: null,
      step: 0,
      points: [],
      tempElement: null
    }
    this.onStateChange(this.state)
  }


  getGuidanceText(): string {
    if (!this.state.isActive || this.state.currentTool !== 'line') {
      return ''
    }

    switch (this.state.step) {
      case 0:
        return 'Click to start the line'
      case 1:
        return 'Click to add point, Enter to finish'
      default:
        return 'Click to add point, Enter to finish'
    }
  }

  isActive(): boolean {
    return this.state.isActive
  }

  public cancelSpawning() {
    // Clear temp element without finalizing it
    this.onTempElementUpdate(null)
    
    // Reset state
    this.state = {
      isActive: false,
      currentTool: null,
      step: 0,
      points: [],
      tempElement: null
    }
    this.onStateChange(this.state)
  }
}
