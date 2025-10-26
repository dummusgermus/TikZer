import type { TikZElement } from '../types'
import { LineSpawning } from './LineSpawning'

export interface SpawningState {
  isActive: boolean
  currentTool: string | null
  step: number
  points: { x: number; y: number }[]
  tempElement: TikZElement | null
}

export class SpawningManager {
  private lineSpawning: LineSpawning
  private guidanceElement: HTMLElement | null = null
  private onSpawningComplete: (() => void) | null = null

  constructor(
    onElementCreated: (element: TikZElement) => void,
    onTempElementUpdate: (element: TikZElement | null) => void,
    onSpawningComplete?: () => void
  ) {
    this.onSpawningComplete = onSpawningComplete || null
    this.lineSpawning = new LineSpawning(
      (state) => this.handleStateChange(state),
      onElementCreated,
      onTempElementUpdate
    )

    this.setupGuidanceWindow()
  }

  private setupGuidanceWindow() {
    // Create guidance window
    this.guidanceElement = document.createElement('div')
    this.guidanceElement.id = 'spawning-guidance'
    this.guidanceElement.style.cssText = `
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      pointer-events: none;
      z-index: 1000;
      display: none;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `

    // Add to canvas container
    const canvasContainer = document.getElementById('tikz-canvas')
    if (canvasContainer) {
      canvasContainer.appendChild(this.guidanceElement)
    }
  }

  startSpawning(tool: string) {
    switch (tool) {
      case 'line':
        this.lineSpawning.startSpawning(tool)
        break
      default:
        console.warn(`Spawning not implemented for tool: ${tool}`)
        return false
    }
    return true
  }

  handleClick(x: number, y: number): boolean {
    if (this.lineSpawning.isActive()) {
      return this.lineSpawning.handleClick(x, y)
    }
    return false
  }

  handleMouseMove(x: number, y: number): boolean {
    if (this.lineSpawning.isActive()) {
      return this.lineSpawning.handleMouseMove(x, y)
    }
    return false
  }

  handleKeyDown(key: string): boolean {
    if (this.lineSpawning.isActive()) {
      return this.lineSpawning.handleKeyDown(key)
    }
    return false
  }

  private handleStateChange(state: SpawningState) {
    if (this.guidanceElement) {
      if (state.isActive) {
        this.guidanceElement.style.display = 'block'
        this.guidanceElement.textContent = this.getGuidanceText(state)
      } else {
        this.guidanceElement.style.display = 'none'
        // Call completion handler when spawning is no longer active
        if (this.onSpawningComplete) {
          this.onSpawningComplete()
        }
      }
    }
  }

  private getGuidanceText(state: SpawningState): string {
    if (!state.isActive) return ''

    switch (state.currentTool) {
      case 'line':
        switch (state.step) {
          case 0:
            return 'Click to start the line'
          case 1:
            return 'Click to add point, Enter to finish'
          default:
            return 'Click to add point, Enter to finish'
        }
      default:
        return ''
    }
  }

  isActive(): boolean {
    return this.lineSpawning.isActive()
  }

  stopSpawning() {
    this.lineSpawning.cancelSpawning()
  }
}
