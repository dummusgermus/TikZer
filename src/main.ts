import './style.css'
import './components/theme-toggle.css'
import { ThemeToggle } from './components/ThemeToggle'
import type { TikZElement } from './types'
import { SpawningManager } from './spawning/SpawningManager'

// Import Konva using dynamic import
let Konva: any

class TikZEditor {
  private stage: any
  private gridLayer: any
  private zeroLinesLayer: any
  private layer: any
  private selectedTool: string = 'select'
  private elements: TikZElement[] = []
  private selectedElement: TikZElement | null = null
  private spawningManager: SpawningManager
  private tempElement: TikZElement | null = null
  private elementCounters: Record<string, number> = {}

  constructor(containerId: string) {
    const container = document.getElementById(containerId)
    if (!container) {
      console.error('Container not found:', containerId)
      throw new Error('Container not found')
    }

    // Get container dimensions
    const width = container.offsetWidth || window.innerWidth
    const height = container.offsetHeight || window.innerHeight

    console.log('Initializing stage with dimensions:', width, 'x', height)

    // Initialize Konva if not already loaded
    if (!Konva) {
      throw new Error('Konva not loaded')
    }

    this.stage = new Konva.Stage({
      container: containerId,
      width: width,
      height: height,
    })

    // Create grid layer (underneath content)
    this.gridLayer = new Konva.Layer()
    this.stage.add(this.gridLayer)

    // Create 0-lines layer (on top of grid, but underneath content)
    this.zeroLinesLayer = new Konva.Layer()
    this.stage.add(this.zeroLinesLayer)

    // Now create the grid and 0-lines (both layers exist now)
    this.createGrid()

    // Create content layer (on top of everything)
    this.layer = new Konva.Layer()
    this.stage.add(this.layer)

    // Set initial scale to zoom in (2.0 = 2x zoom in)
    const initialScale = 5.1
    this.stage.scale({ x: initialScale, y: initialScale })

    // Center the view on (0, 0) by offsetting the stage position
    // The stage shows (0, 0) in the center of the viewport
    const initialX = width / 2
    const initialY = height / 2
    this.stage.position({ x: initialX, y: initialY })

    // Setup custom pan and zoom with Konva
    let scaleBy = 1.1
    let lastDist = 0

    // Helper function to clamp stage position within bounds
    const clampStagePosition = () => {
      const stage = this.stage
      const scale = stage.scaleX()
      const stageWidth = stage.width()
      const stageHeight = stage.height()
      const currentX = stage.x()
      const currentY = stage.y()
      
      // Bounds for the grid: -500 to 500 cm in both directions
      // Convert to pixels: 1 cm = 10 pixels
      const pixelsPerCm = 10
      const gridMaxCm = 500
      const gridMinCm = -500
      const gridMax = gridMaxCm * pixelsPerCm // 5000 pixels
      const gridMin = gridMinCm * pixelsPerCm // -5000 pixels
      
      // Convert current stage position to world coordinates
      const worldLeft = -currentX / scale
      const worldTop = -currentY / scale
      
      // Clamp world coordinates to grid bounds
      const clampedWorldLeft = Math.max(gridMin, Math.min(gridMax - stageWidth / scale, worldLeft))
      const clampedWorldTop = Math.max(gridMin, Math.min(gridMax - stageHeight / scale, worldTop))
      
      // Convert back to stage coordinates
      const newStageX = -clampedWorldLeft * scale
      const newStageY = -clampedWorldTop * scale
      
      stage.position({ x: newStageX, y: newStageY })
    }

    // Mouse wheel zoom
    this.stage.on('wheel', (e: any) => {
      e.evt.preventDefault()
      
      const oldScale = this.stage.scaleX()
      const pointer = this.stage.getPointerPosition()
      
      if (!pointer) return
      
      const mousePointTo = {
        x: (pointer.x - this.stage.x()) / oldScale,
        y: (pointer.y - this.stage.y()) / oldScale,
      }
      
      let direction = e.evt.deltaY > 0 ? -1 : 1
      if (e.evt.ctrlKey) {
        direction = -direction
      }
      
      const newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy
      const clampedScale = Math.max(1, Math.min(50, newScale))
      
      this.stage.scale({ x: clampedScale, y: clampedScale })
      
      const newPos = {
        x: pointer.x - mousePointTo.x * clampedScale,
        y: pointer.y - mousePointTo.y * clampedScale,
      }
      
      this.stage.position(newPos)
      clampStagePosition()
    })

    // Touch events for pinch-to-zoom
    this.stage.on('touchstart', (e: any) => {
      if (e.evt.touches.length === 2) {
        e.evt.preventDefault()
        const touch1 = e.evt.touches[0]
        const touch2 = e.evt.touches[1]
        const dist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY)
        lastDist = dist
      }
    })

    this.stage.on('touchmove', (e: any) => {
      if (e.evt.touches.length === 2) {
        e.evt.preventDefault()
        const touch1 = e.evt.touches[0]
        const touch2 = e.evt.touches[1]
        const dist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY)
        
        if (lastDist > 0) {
          const scale = dist / lastDist
          const oldScale = this.stage.scaleX()
          const newScale = Math.max(0.4, Math.min(50, oldScale * scale))
          
          this.stage.scale({ x: newScale, y: newScale })
          lastDist = dist
        }
      }
    })

    // Pan with left mouse button or middle mouse button
    let isDragging = false
    let lastPointerPosition = { x: 0, y: 0 }

    this.stage.on('mousedown', (e: any) => {
      const pressedButton = e.evt.button
      const isLeftClick = pressedButton === 0
      const isMiddleClick = pressedButton === 1
      
      if (isLeftClick || isMiddleClick) {
        e.evt.preventDefault()
        isDragging = true
        lastPointerPosition = this.stage.getPointerPosition()!
      }
    })

    this.stage.on('mousemove', () => {
      if (!isDragging) return

      const pointerPos = this.stage.getPointerPosition()
      if (!pointerPos) return

      const dx = pointerPos.x - lastPointerPosition.x
      const dy = pointerPos.y - lastPointerPosition.y

      const newPos = {
        x: this.stage.x() + dx,
        y: this.stage.y() + dy,
      }

      this.stage.position(newPos)
      clampStagePosition()
      lastPointerPosition = pointerPos
    })

    this.stage.on('mouseup', () => {
      isDragging = false
    })

    this.stage.container().addEventListener('contextmenu', (e: any) => {
      e.preventDefault()
    })

    // Handle window resize
    window.addEventListener('resize', () => {
      const newWidth = container.offsetWidth || window.innerWidth
      const newHeight = container.offsetHeight || window.innerHeight
      this.stage.width(newWidth)
      this.stage.height(newHeight)
      this.layer.draw()
    })

    // Initialize spawning manager
    this.spawningManager = new SpawningManager(
      (element) => this.addElement(element),
      (element) => this.setTempElement(element),
      () => this.onSpawningComplete()
    )

    this.setupEventListeners()
    this.render()
  }

  private createGrid() {
    // Get grid color based on theme
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'
    
    // Grid spacing in pixels (1 cm = 10 pixels, so 0.5 cm = 5 pixels)
    const pixelsPerCm = 10
    const gridSizePx = 5
    
    // Draw grid as vector lines for better quality
    // Grid extent: -500 to 500 cm in both axes
    // Convert cm to pixels: 1 cm = 10 pixels
    const gridMaxCm = 500
    const gridMinCm = -500
    const gridMaxPx = gridMaxCm * pixelsPerCm // 5000 pixels
    const gridMinPx = gridMinCm * pixelsPerCm // -5000 pixels
    
    // Vertical lines (including 0-lines with normal grid color)
    for (let x = gridMinPx; x <= gridMaxPx; x += gridSizePx) {
      const line = new Konva.Line({
        points: [x + 0.5, gridMinPx, x + 0.5, gridMaxPx], // Offset by 0.5 for crisp rendering
        stroke: gridColor,
        strokeWidth: 1,
        listening: false,
        perfectDrawEnabled: false,
        strokeScaleEnabled: false, // Keep line thickness constant when zooming
      })
      this.gridLayer.add(line)
    }
    
    // Horizontal lines (including 0-lines with normal grid color)
    for (let y = gridMinPx; y <= gridMaxPx; y += gridSizePx) {
      const line = new Konva.Line({
        points: [gridMinPx, y + 0.5, gridMaxPx, y + 0.5], // Offset by 0.5 for crisp rendering
        stroke: gridColor,
        strokeWidth: 1,
        listening: false,
        perfectDrawEnabled: false,
        strokeScaleEnabled: false, // Keep line thickness constant when zooming
      })
      this.gridLayer.add(line)
    }
    
    this.gridLayer.draw()
    
    // Create 0-lines separately
    this.createZeroLines()
  }

  private createZeroLines() {
    // Get 0-line color based on theme
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
    const zeroLineColor = isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.15)'
    
    const pixelsPerCm = 10
    const gridMaxCm = 500
    const gridMinCm = -500
    const gridMaxPx = gridMaxCm * pixelsPerCm // 5000 pixels
    const gridMinPx = gridMinCm * pixelsPerCm // -5000 pixels
    
    // Vertical 0-line
    const verticalLine = new Konva.Line({
      points: [0.5, gridMinPx, 0.5, gridMaxPx],
      stroke: zeroLineColor,
      strokeWidth: 1,
      listening: false,
      perfectDrawEnabled: false,
      strokeScaleEnabled: false,
    })
    this.zeroLinesLayer.add(verticalLine)
    
    // Horizontal 0-line
    const horizontalLine = new Konva.Line({
      points: [gridMinPx, 0.5, gridMaxPx, 0.5],
      stroke: zeroLineColor,
      strokeWidth: 1,
      listening: false,
      perfectDrawEnabled: false,
      strokeScaleEnabled: false,
    })
    this.zeroLinesLayer.add(horizontalLine)
    
    this.zeroLinesLayer.draw()
  }

  private setupEventListeners() {
    // Tool selection is now handled in setupToolSelection()
    this.setupToolSelection()

    // Canvas click
    this.stage.on('click', (e: any) => {
      const pointerPos = this.stage.getPointerPosition()
      if (!pointerPos) return

      // Convert screen coordinates to stage coordinates
      const scale = this.stage.scaleX()
      const x = (pointerPos.x - this.stage.x()) / scale
      const y = (pointerPos.y - this.stage.y()) / scale

      // Try spawning manager first
      if (this.spawningManager.handleClick(x, y)) {
        return
      }

      // Fall back to original behavior
      if (this.selectedTool === 'select') {
        this.handleSelect(e)
      } else {
        this.handleCreate()
      }
    })

    // Track mouse movement for coordinate display and spawning
    this.stage.on('mousemove', () => {
      this.updateCursorCoords()
      const coordsEl = document.getElementById('cursor-coords')
      if (coordsEl) coordsEl.style.display = 'block'

      // Handle spawning mouse move
      const pointerPos = this.stage.getPointerPosition()
      if (pointerPos) {
        const scale = this.stage.scaleX()
        const x = (pointerPos.x - this.stage.x()) / scale
        const y = (pointerPos.y - this.stage.y()) / scale
        this.spawningManager.handleMouseMove(x, y)
      }
    })

    this.stage.on('mouseleave', () => {
      const coordsEl = document.getElementById('cursor-coords')
      if (coordsEl) coordsEl.style.display = 'none'
    })

    // Handle keyboard events for spawning
    document.addEventListener('keydown', (e) => {
      if (this.spawningManager.handleKeyDown(e.key)) {
        e.preventDefault()
      }
    })

    // Compile button
    document.getElementById('compile-btn')?.addEventListener('click', () => {
      this.compileToTikZ()
    })
  }

  public resetView() {
    // Reset the view to the origin (0, 0) at the initial scale
    const initialScale = 5.1
    const width = this.stage.width()
    const height = this.stage.height()
    const initialX = width / 2
    const initialY = height / 2
    
    this.stage.scale({ x: initialScale, y: initialScale })
    this.stage.position({ x: initialX, y: initialY })
    this.gridLayer.draw()
    this.layer.draw()
  }

  public toggleGrid() {
    // Toggle grid visibility (but not 0-lines)
    const isVisible = this.gridLayer.visible()
    this.gridLayer.visible(!isVisible)
    this.gridLayer.draw()
    
    // Update the menu option text
    const toggleOption = document.getElementById('toggle-grid-option')
    if (toggleOption) {
      toggleOption.textContent = isVisible ? 'Turn grid on' : 'Turn grid off'
    }
  }

  public toggleZeroLines() {
    // Toggle 0-lines visibility
    const isVisible = this.zeroLinesLayer.visible()
    this.zeroLinesLayer.visible(!isVisible)
    this.zeroLinesLayer.draw()
    
    // Update the menu option text
    const toggleOption = document.getElementById('toggle-zero-lines-option')
    if (toggleOption) {
      toggleOption.textContent = isVisible ? 'Turn 0-lines on' : 'Turn 0-lines off'
    }
  }

  private updateCursorCoords() {
    const pointerPos = this.stage.getPointerPosition()
    if (!pointerPos) return

    // Convert screen coordinates to stage coordinates (in pixels)
    const scale = this.stage.scaleX()
    const xPx = (pointerPos.x - this.stage.x()) / scale
    const yPx = (pointerPos.y - this.stage.y()) / scale

    // Convert pixels to centimeters (1 pixel = 0.1 cm)
    const pixelsPerCm = 10
    const xCm = xPx / pixelsPerCm
    const yCm = yPx / pixelsPerCm

    const coordsEl = document.getElementById('cursor-coords')
    if (coordsEl) {
      coordsEl.textContent = `(${xCm.toFixed(1)}, ${yCm.toFixed(1)}) cm`
    }
  }

  private generateElementName(type: string): string {
    if (!this.elementCounters[type]) {
      this.elementCounters[type] = 0
    }
    this.elementCounters[type]++
    return `${type} ${this.elementCounters[type]}`
  }

  private addElement(element: TikZElement) {
    // Generate proper name for the element
    element.name = this.generateElementName(element.type)
    this.elements.push(element)
    this.render()
  }

  private setTempElement(element: TikZElement | null) {
    this.tempElement = element
    this.render()
  }

  private onSpawningComplete() {
    // Switch back to select mode after spawning is complete
    this.selectedTool = 'select'
    document.querySelectorAll('.tool-button').forEach(b => b.classList.remove('active'))
    const selectButton = document.querySelector('.tool-button[data-tool="select"]')
    if (selectButton) {
      selectButton.classList.add('active')
    }
  }

  private handleSelect(e: any) {
    const clickedShape = e.target
    if (clickedShape === this.stage || clickedShape === this.layer) {
      this.selectedElement = null
      this.updateSidebar()
      return
    }
    
    this.selectedElement = this.elements.find(el => el.id === clickedShape.id()) || null
    this.updateSidebar()
  }

  private handleCreate() {
    const pointerPos = this.stage.getPointerPosition()
    if (!pointerPos) return

    const element = this.createElement(pointerPos.x, pointerPos.y)
    if (element) {
      this.elements.push(element)
      this.render()
    }
  }

  private createElement(x: number, y: number): TikZElement | null {
    const id = `element_${Date.now()}`
    const name = this.generateElementName(this.selectedTool)
    
    switch (this.selectedTool) {
      // Basics
      case 'line':
        return {
          id,
          name,
          type: 'line',
          x,
          y,
          properties: { toX: x + 50, toY: y + 50, stroke: '#d4d4d4', strokeWidth: 0.4 }
        }
      case 'rect':
        return {
          id,
          name,
          type: 'rect',
          x,
          y,
          properties: { width: 80, height: 50, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'square':
        return {
          id,
          name,
          type: 'rect',
          x,
          y,
          properties: { width: 60, height: 60, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'circle':
        return {
          id,
          name,
          type: 'circle',
          x,
          y,
          properties: { radius: 30, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'ellipse':
        return {
          id,
          name,
          type: 'ellipse',
          x,
          y,
          properties: { radiusX: 40, radiusY: 25, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'polygon':
        return {
          id,
          name,
          type: 'polygon',
          x,
          y,
          properties: { sides: 6, radius: 30, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'text':
        return {
          id,
          name,
          type: 'text',
          x,
          y,
          properties: { text: 'Text', fontSize: 20, fill: '#d4d4d4' }
        }
      // Graphs
      case 'node':
        return {
          id,
          name,
          type: 'node',
          x,
          y,
          properties: { text: 'Node', radius: 20, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'edge':
        return {
          id,
          name,
          type: 'edge',
          x,
          y,
          properties: { toX: x + 60, toY: y + 40, stroke: '#d4d4d4', strokeWidth: 2, arrow: true }
        }
      case 'tree':
        return {
          id,
          name,
          type: 'tree',
          x,
          y,
          properties: { levels: 3, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'matrix':
        return {
          id,
          name,
          type: 'matrix',
          x,
          y,
          properties: { rows: 3, cols: 3, fill: '#098842', stroke: '#065b2d', strokeWidth: 2 }
        }
      case 'selfloop':
        return {
          id,
          name,
          type: 'selfloop',
          x,
          y,
          properties: { radius: 25, stroke: '#d4d4d4', strokeWidth: 2 }
        }
      // Math & Plots
      case 'axis2d':
        return {
          id,
          name,
          type: 'axis2d',
          x,
          y,
          properties: { width: 100, height: 80, stroke: '#d4d4d4', strokeWidth: 1 }
        }
      case 'axis3d':
        return {
          id,
          name,
          type: 'axis3d',
          x,
          y,
          properties: { width: 100, height: 80, stroke: '#d4d4d4', strokeWidth: 1 }
        }
      case 'grid':
        return {
          id,
          name,
          type: 'grid',
          x,
          y,
          properties: { width: 100, height: 80, stroke: '#d4d4d4', strokeWidth: 1 }
        }
      // Decorations & Styling
      case 'brace':
        return {
          id,
          name,
          type: 'brace',
          x,
          y,
          properties: { width: 60, height: 40, stroke: '#d4d4d4', strokeWidth: 2 }
        }
      default:
        return null
    }
  }

  private render() {
    this.layer.destroyChildren()

    // Render all elements
    this.elements.forEach(el => {
      const shape = this.createShapeFromElement(el)
      if (shape) {
        this.layer.add(shape)
      }
    })

    // Render temp element if it exists
    if (this.tempElement) {
      const tempShape = this.createShapeFromElement(this.tempElement)
      if (tempShape) {
        this.layer.add(tempShape)
      }
    }

    this.layer.draw()
    this.updateTikZCode()
  }

  private createShapeFromElement(el: TikZElement): any {
    let shape: any

    switch (el.type) {
      case 'circle':
        shape = new Konva.Circle({
          id: el.id,
          x: el.x,
          y: el.y,
          radius: el.properties.radius,
          fill: el.properties.fill,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'rect':
        shape = new Konva.Rect({
          id: el.id,
          x: el.x,
          y: el.y,
          width: el.properties.width,
          height: el.properties.height,
          fill: el.properties.fill,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'line':
        const linePoints = this.getLinePoints(el.properties, el)
        shape = new Konva.Line({
          id: el.id,
          points: linePoints,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          opacity: el.properties.opacity || 1,
          dash: this.getDashPattern(el.properties),
          draggable: true,
          lineJoin: el.properties.roundedCorners > 0 ? 'round' : 'miter',
          lineCap: 'butt',
        })
        
        // Add arrow tips if specified
        this.addArrowTips(shape, el.properties)
        shape.on('dragmove', () => {
          const dx = shape.x() - el.x
          const dy = shape.y() - el.y
          el.x = shape.x()
          el.y = shape.y()
          el.properties.toX += dx
          el.properties.toY += dy
          shape.points([el.x, el.y, el.properties.toX, el.properties.toY])
          this.updateTikZCode()
        })
        break

      case 'polyline':
        // Convert points array to flat array for Konva
        let polylinePoints: number[] = []
        el.properties.points.forEach((point: { x: number; y: number }) => {
          polylinePoints.push(point.x, point.y)
        })
        
        // Apply rounded corners if specified
        if (el.properties.roundedCorners > 0) {
          polylinePoints = this.applyRoundedCornersToPolyline(polylinePoints, el.properties.roundedCorners)
        }
        
        shape = new Konva.Line({
          id: el.id,
          points: polylinePoints,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          opacity: el.properties.opacity || 1,
          dash: this.getDashPattern(el.properties),
          draggable: true,
          lineJoin: 'butt',
          lineCap: 'butt',
        })
        
        // Add arrow tips if specified
        this.addArrowTips(shape, el.properties)
        shape.on('dragmove', () => {
          const dx = shape.x() - el.x
          const dy = shape.y() - el.y
          el.x = shape.x()
          el.y = shape.y()
          
          // Update all points in the polyline
          el.properties.points.forEach((point: { x: number; y: number }) => {
            point.x += dx
            point.y += dy
          })
          
          // Update the points array for rendering
          const newPolylinePoints: number[] = []
          el.properties.points.forEach((point: { x: number; y: number }) => {
            newPolylinePoints.push(point.x, point.y)
          })
          shape.points(newPolylinePoints)
          this.updateTikZCode()
        })
        break

      case 'text':
        shape = new Konva.Text({
          id: el.id,
          x: el.x,
          y: el.y,
          text: el.properties.text,
          fontSize: el.properties.fontSize,
          fill: el.properties.fill,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'ellipse':
        shape = new Konva.Ellipse({
          id: el.id,
          x: el.x,
          y: el.y,
          radiusX: el.properties.radiusX,
          radiusY: el.properties.radiusY,
          fill: el.properties.fill,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'polygon':
        // Create a simple hexagon for now
        const sides = el.properties.sides || 6
        const radius = el.properties.radius || 30
        const polygonPoints = []
        for (let i = 0; i < sides; i++) {
          const angle = (i * 2 * Math.PI) / sides
          polygonPoints.push(Math.cos(angle) * radius)
          polygonPoints.push(Math.sin(angle) * radius)
        }
        shape = new Konva.Line({
          id: el.id,
          x: el.x,
          y: el.y,
          points: polygonPoints,
          closed: true,
          fill: el.properties.fill,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'node':
        shape = new Konva.Circle({
          id: el.id,
          x: el.x,
          y: el.y,
          radius: el.properties.radius,
          fill: el.properties.fill,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'edge':
        shape = new Konva.Line({
          id: el.id,
          points: [el.x, el.y, el.properties.toX, el.properties.toY],
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          const dx = shape.x() - el.x
          const dy = shape.y() - el.y
          el.x = shape.x()
          el.y = shape.y()
          el.properties.toX += dx
          el.properties.toY += dy
          shape.points([el.x, el.y, el.properties.toX, el.properties.toY])
          this.updateTikZCode()
        })
        break

      case 'tree':
        // Create a simple tree representation
        shape = new Konva.Rect({
          id: el.id,
          x: el.x,
          y: el.y,
          width: 40,
          height: 60,
          fill: el.properties.fill,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'matrix':
        // Create a simple matrix representation
        shape = new Konva.Rect({
          id: el.id,
          x: el.x,
          y: el.y,
          width: 80,
          height: 60,
          fill: el.properties.fill,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'selfloop':
        // Create a simple self-loop representation
        shape = new Konva.Circle({
          id: el.id,
          x: el.x,
          y: el.y,
          radius: el.properties.radius,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          fill: 'transparent',
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'axis2d':
      case 'axis3d':
      case 'grid':
        // Create axis/grid representation
        shape = new Konva.Rect({
          id: el.id,
          x: el.x,
          y: el.y,
          width: el.properties.width,
          height: el.properties.height,
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          fill: 'transparent',
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break

      case 'brace':
        // Create a simple brace representation
        shape = new Konva.Line({
          id: el.id,
          x: el.x,
          y: el.y,
          points: [0, 0, 0, el.properties.height, 10, el.properties.height - 10, 20, el.properties.height],
          stroke: el.properties.stroke,
          strokeWidth: el.properties.strokeWidth,
          draggable: true,
        })
        shape.on('dragmove', () => {
          el.x = shape.x()
          el.y = shape.y()
          this.updateTikZCode()
        })
        break
    }

    return shape
  }

  private updateSidebar() {
    const sidebar = document.querySelector('.sidebar')
    if (!sidebar) return
    
    if (!this.selectedElement) {
      // Show create menu
      this.showCreateMenu()
    } else {
      // Show edit menu
      this.showEditMenu()
    }
  }

  private showCreateMenu() {
    const sidebar = document.querySelector('.sidebar')
    if (!sidebar) return

    sidebar.innerHTML = `
      <div class="sidebar-header">Create</div>
      
      <!-- Basics -->
      <div class="sidebar-section">
        <div class="sidebar-section-title">Basics</div>
        <div class="tool-category">
          <div class="tool-button" data-tool="line" title="Line">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
            <div class="tool-label">Line</div>
          </div>
          <div class="tool-button" data-tool="rect" title="Rectangle">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              </svg>
            </div>
            <div class="tool-label">Rectangle</div>
          </div>
          <div class="tool-button" data-tool="square" title="Square">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              </svg>
            </div>
            <div class="tool-label">Square</div>
          </div>
          <div class="tool-button" data-tool="circle" title="Circle">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="9"/>
              </svg>
            </div>
            <div class="tool-label">Circle</div>
          </div>
          <div class="tool-button" data-tool="ellipse" title="Ellipse">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="12" rx="9" ry="6"/>
              </svg>
            </div>
            <div class="tool-label">Ellipse</div>
          </div>
          <div class="tool-button" data-tool="polygon" title="Polygon">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"/>
              </svg>
            </div>
            <div class="tool-label">Polygon</div>
          </div>
          <div class="tool-button" data-tool="text" title="Text">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="4,7 4,4 20,4 20,7"/>
                <line x1="9" y1="20" x2="15" y2="20"/>
                <line x1="12" y1="4" x2="12" y2="20"/>
              </svg>
            </div>
            <div class="tool-label">Text</div>
          </div>
        </div>
      </div>

      <!-- Graphs -->
      <div class="sidebar-section">
        <div class="sidebar-section-title">Graphs</div>
        <div class="tool-category">
          <div class="tool-button" data-tool="node" title="Node">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="8"/>
                <circle cx="12" cy="12" r="3" fill="currentColor"/>
              </svg>
            </div>
            <div class="tool-label">Node</div>
          </div>
          <div class="tool-button" data-tool="edge" title="Edge">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="15,8 19,12 15,16"/>
              </svg>
            </div>
            <div class="tool-label">Edge</div>
          </div>
          <div class="tool-button" data-tool="tree" title="Tree">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="6" r="2"/>
                <line x1="12" y1="8" x2="8" y2="14"/>
                <line x1="12" y1="8" x2="16" y2="14"/>
                <circle cx="8" cy="16" r="2"/>
                <circle cx="16" cy="16" r="2"/>
              </svg>
            </div>
            <div class="tool-label">Tree</div>
          </div>
          <div class="tool-button" data-tool="matrix" title="Matrix">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
                <line x1="15" y1="3" x2="15" y2="21"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="3" y1="15" x2="21" y2="15"/>
              </svg>
            </div>
            <div class="tool-label">Matrix</div>
          </div>
          <div class="tool-button" data-tool="selfloop" title="Self-loop">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a10 10 0 1 0 10 10"/>
                <path d="M12 2a10 10 0 0 1 10 10"/>
                <polyline points="8,12 12,8 16,12"/>
              </svg>
            </div>
            <div class="tool-label">Self-loop</div>
          </div>
        </div>
      </div>

      <!-- Math & Plots -->
      <div class="sidebar-section">
        <div class="sidebar-section-title">Math & Plots</div>
        <div class="tool-category">
          <div class="tool-button" data-tool="axis2d" title="2D Axis">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="12" x2="12" y2="1"/>
                <line x1="12" y1="12" x2="23" y2="12"/>
                <polyline points="10,3 12,1 14,3"/>
                <polyline points="21,10 23,12 21,14"/>
              </svg>
            </div>
            <div class="tool-label">2D Axis</div>
          </div>
          <div class="tool-button" data-tool="axis3d" title="3D Axis">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="3" x2="3" y2="21"/>
                <line x1="3" y1="21" x2="21" y2="21"/>
                <line x1="3" y1="21" x2="12" y2="12"/>
                <polyline points="6,18 9,15 12,12"/>
              </svg>
            </div>
            <div class="tool-label">3D Axis</div>
          </div>
          <div class="tool-button" data-tool="grid" title="Grid">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
                <line x1="15" y1="3" x2="15" y2="21"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="3" y1="15" x2="21" y2="15"/>
              </svg>
            </div>
            <div class="tool-label">Grid</div>
          </div>
          <div class="tool-button" data-tool="brace" title="Brace">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/>
                <path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>
              </svg>
            </div>
            <div class="tool-label">Brace</div>
          </div>
        </div>
      </div>
    `

    // Re-attach tool selection event listeners
    this.setupToolSelection()
  }

  private setupToolSelection() {
    // Tool selection
    document.querySelectorAll('.tool-button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-button').forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
        this.selectedTool = btn.getAttribute('data-tool') || 'select'
        
        // Start spawning for line tool
        if (this.selectedTool === 'line') {
          this.spawningManager.startSpawning('line')
        }
      })
    })
  }

  private showEditMenu() {
    const sidebar = document.querySelector('.sidebar')
    if (!sidebar || !this.selectedElement) return

    sidebar.innerHTML = this.generateEditMenu(this.selectedElement)
    this.setupEditMenuEventListeners()
  }

  private generateEditMenu(element: TikZElement): string {
    const elementType = element.type
    let html = `
      <div class="sidebar-header">
        <span class="element-name-display" id="element-name-display">${element.name}</span>
        <button class="edit-name-btn" id="edit-name-btn" aria-label="Edit name">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <input type="text" class="element-name-input" id="element-name-input" value="${element.name}" style="display: none;">
      </div>
    `

    // Add element-specific editing options
    if (elementType === 'line' || elementType === 'polyline') {
      html += this.generateLineEditMenu(element)
    } else {
      html += this.generateGenericEditMenu(element)
    }

    return html
  }

  private generateLineEditMenu(element: TikZElement): string {
    const props = element.properties
    return `
      <!-- Line Properties -->
      <div class="sidebar-section">
        <!-- Line Width and Color Row -->
        <div class="property-row">
          <div class="property-group">
            <label class="property-label">Line Width</label>
            <input type="number" class="property-input" data-property="strokeWidth" value="${(props.strokeWidth || 0.4).toString().replace(',', '.')}" min="0.1" max="20" step="0.1">
          </div>
          <div class="property-group">
            <label class="property-label">Color</label>
            <input type="color" class="property-input" data-property="stroke" value="${props.stroke || '#000000'}">
          </div>
        </div>

        <!-- Opacity and Line Style Row -->
        <div class="property-row">
          <div class="property-group">
            <label class="property-label">Opacity</label>
            <input type="number" class="property-input" data-property="opacity" value="${(props.opacity || 1).toString().replace(',', '.')}" min="0" max="1" step="0.1">
          </div>
          <div class="property-group">
            <label class="property-label">Line Style</label>
            <select class="property-input" data-property="lineStyle" id="line-style-select">
              <option value="solid" ${props.lineStyle === 'solid' ? 'selected' : ''}>Solid</option>
              <option value="dashed" ${props.lineStyle === 'dashed' ? 'selected' : ''}>Dashed</option>
              <option value="dotted" ${props.lineStyle === 'dotted' ? 'selected' : ''}>Dotted</option>
            </select>
          </div>
        </div>

        <!-- Dash Pattern (shown when dashed/dotted) -->
        <div class="property-group" id="dash-pattern-group" style="display: ${props.lineStyle === 'dashed' || props.lineStyle === 'dotted' ? 'block' : 'none'};">
          <div class="property-row">
            <div class="property-group">
              <label class="property-label">Dash On</label>
              <input type="number" class="property-input" data-property="dashOn" value="${(props.dashOn || 5).toString().replace(',', '.')}" min="1" step="1">
            </div>
            <div class="property-group">
              <label class="property-label">Dash Off</label>
              <input type="number" class="property-input" data-property="dashOff" value="${(props.dashOff || 5).toString().replace(',', '.')}" min="1" step="1">
            </div>
          </div>
        </div>

        <!-- Arrow Options -->
        <div class="property-group">
          <label class="property-label">Arrow Tips</label>
          <div class="arrow-buttons-container">
            <div class="arrow-button-group">
              <button class="arrow-button ${props.arrowLeft ? 'active' : ''}" data-arrow="left" id="arrow-left-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
              </button>
              <div class="arrow-dropdown" id="arrow-left-dropdown" style="display: ${props.arrowLeft ? 'block' : 'none'};">
                <select class="property-input" data-property="arrowLeftType">
                  <option value="stealth" ${props.arrowLeftType === 'stealth' ? 'selected' : ''}>Stealth</option>
                  <option value="latex" ${props.arrowLeftType === 'latex' ? 'selected' : ''}>Latex</option>
                  <option value="to" ${props.arrowLeftType === 'to' ? 'selected' : ''}>To</option>
                  <option value="triangle" ${props.arrowLeftType === 'triangle' ? 'selected' : ''}>Triangle</option>
                </select>
              </div>
            </div>
            <div class="arrow-button-group">
              <button class="arrow-button ${props.arrowRight ? 'active' : ''}" data-arrow="right" id="arrow-right-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <div class="arrow-dropdown" id="arrow-right-dropdown" style="display: ${props.arrowRight ? 'block' : 'none'};">
                <select class="property-input" data-property="arrowRightType">
                  <option value="stealth" ${props.arrowRightType === 'stealth' ? 'selected' : ''}>Stealth</option>
                  <option value="latex" ${props.arrowRightType === 'latex' ? 'selected' : ''}>Latex</option>
                  <option value="to" ${props.arrowRightType === 'to' ? 'selected' : ''}>To</option>
                  <option value="triangle" ${props.arrowRightType === 'triangle' ? 'selected' : ''}>Triangle</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Rounded Corners and Decorations Row -->
        <div class="property-row">
          <div class="property-group">
            <label class="property-label">Rounded Corners</label>
            <input type="number" class="property-input" data-property="roundedCorners" value="${(props.roundedCorners || 0).toString().replace(',', '.')}" min="0" max="10" step="0.1">
          </div>
          <div class="property-group">
            <label class="property-label">Decorations</label>
            <select class="property-input" data-property="decorations" id="decorations-select">
              <option value="none" ${props.decorations === 'none' ? 'selected' : ''}>None</option>
              <option value="snake" ${props.decorations === 'snake' ? 'selected' : ''}>Snake</option>
            </select>
          </div>
        </div>

        <!-- Text Label -->
        <div class="property-group">
          <label class="property-label">Text Label</label>
          <input type="text" class="property-input" data-property="textLabel" value="${props.textLabel || ''}" placeholder="Enter label text" id="text-label-input">
        </div>

        <!-- Text Options (shown when text is entered) -->
        <div class="property-group" id="text-options-group" style="display: ${props.textLabel ? 'block' : 'none'};">
          <div class="property-row">
            <div class="property-group">
              <label class="property-label">X Offset</label>
              <input type="number" class="property-input" data-property="textXOffset" value="${(props.textXOffset || 0).toString().replace(',', '.')}" step="0.1">
            </div>
            <div class="property-group">
              <label class="property-label">Y Offset</label>
              <input type="number" class="property-input" data-property="textYOffset" value="${(props.textYOffset || 0).toString().replace(',', '.')}" step="0.1">
            </div>
          </div>
          <div class="property-group">
            <label class="property-label">Text Position</label>
            <select class="property-input" data-property="textPosition">
              <option value="center" ${props.textPosition === 'center' ? 'selected' : ''}>Center</option>
              <option value="above" ${props.textPosition === 'above' ? 'selected' : ''}>Above</option>
              <option value="below" ${props.textPosition === 'below' ? 'selected' : ''}>Below</option>
              <option value="left" ${props.textPosition === 'left' ? 'selected' : ''}>Left</option>
              <option value="right" ${props.textPosition === 'right' ? 'selected' : ''}>Right</option>
            </select>
          </div>
        </div>
      </div>
    `
  }

  private generateGenericEditMenu(element: TikZElement): string {
    const props = element.properties
    let html = '<div class="sidebar-section"><div class="sidebar-section-title">Properties</div>'

    Object.keys(props).forEach(key => {
      const label = key.charAt(0).toUpperCase() + key.slice(1)
      const value = props[key]
      
      if (key === 'fill' || key === 'stroke') {
        html += `
          <div class="property-group">
            <label class="property-label">${label}</label>
            <input type="color" class="property-input" data-property="${key}" value="${value}">
          </div>
        `
      } else {
        const inputType = typeof value === 'number' ? 'number' : 'text'
        html += `
          <div class="property-group">
            <label class="property-label">${label}</label>
            <input type="${inputType}" class="property-input" data-property="${key}" value="${value}">
          </div>
        `
      }
    })

    html += '</div>'
    return html
  }

  private setupEditMenuEventListeners() {
    if (!this.selectedElement) return

    // Element name editing
    this.setupElementNameEditing()

    // Property input listeners
    document.querySelectorAll('.property-input').forEach(input => {
      input.addEventListener('input', (e: any) => {
        const property = e.target.getAttribute('data-property')
        let value: any
        
        if (e.target.type === 'checkbox') {
          value = e.target.checked
        } else if (e.target.type === 'number') {
          // Handle both comma and dot decimal separators
          const normalizedValue = e.target.value.replace(',', '.')
          value = parseFloat(normalizedValue)
        } else {
          value = e.target.value
        }
        
        if (this.selectedElement) {
          this.selectedElement.properties[property] = value
          this.render()
        }
      })
    })

    // Line style change handler
    const lineStyleSelect = document.getElementById('line-style-select')
    if (lineStyleSelect) {
      lineStyleSelect.addEventListener('change', (e: any) => {
        const dashPatternGroup = document.getElementById('dash-pattern-group')
        if (dashPatternGroup) {
          dashPatternGroup.style.display = e.target.value === 'dashed' || e.target.value === 'dotted' ? 'block' : 'none'
        }
      })
    }

    // Arrow button handlers
    const arrowLeftBtn = document.getElementById('arrow-left-btn')
    const arrowRightBtn = document.getElementById('arrow-right-btn')
    
    if (arrowLeftBtn) {
      arrowLeftBtn.addEventListener('click', () => {
        const isActive = arrowLeftBtn.classList.contains('active')
        const dropdown = document.getElementById('arrow-left-dropdown')
        
        if (isActive) {
          arrowLeftBtn.classList.remove('active')
          if (dropdown) dropdown.style.display = 'none'
          if (this.selectedElement) {
            this.selectedElement.properties.arrowLeft = false
          }
        } else {
          arrowLeftBtn.classList.add('active')
          if (dropdown) dropdown.style.display = 'block'
          if (this.selectedElement) {
            this.selectedElement.properties.arrowLeft = true
          }
        }
        this.render()
      })
    }

    if (arrowRightBtn) {
      arrowRightBtn.addEventListener('click', () => {
        const isActive = arrowRightBtn.classList.contains('active')
        const dropdown = document.getElementById('arrow-right-dropdown')
        
        if (isActive) {
          arrowRightBtn.classList.remove('active')
          if (dropdown) dropdown.style.display = 'none'
          if (this.selectedElement) {
            this.selectedElement.properties.arrowRight = false
          }
        } else {
          arrowRightBtn.classList.add('active')
          if (dropdown) dropdown.style.display = 'block'
          if (this.selectedElement) {
            this.selectedElement.properties.arrowRight = true
          }
        }
        this.render()
      })
    }

    // Text label change handler
    const textLabelInput = document.getElementById('text-label-input')
    if (textLabelInput) {
      textLabelInput.addEventListener('input', (e: any) => {
        const textOptionsGroup = document.getElementById('text-options-group')
        if (textOptionsGroup) {
          textOptionsGroup.style.display = e.target.value.trim() ? 'block' : 'none'
        }
      })
    }

  }

  private setupElementNameEditing() {
    const nameDisplay = document.getElementById('element-name-display')
    const editBtn = document.getElementById('edit-name-btn')
    const nameInput = document.getElementById('element-name-input') as HTMLInputElement

    if (!nameDisplay || !editBtn || !nameInput) return

    function enableEditMode() {
      nameDisplay!.style.display = 'none'
      editBtn!.style.display = 'none'
      nameInput!.style.display = 'block'
      nameInput!.value = nameDisplay!.textContent || ''
      nameInput!.focus()
      nameInput!.select()
    }

    const saveName = () => {
      const newName = nameInput!.value.trim() || this.selectedElement?.type + ' 1'
      nameDisplay!.textContent = newName
      nameDisplay!.style.display = 'inline'
      editBtn!.style.display = 'block'
      nameInput!.style.display = 'none'
      
      if (this.selectedElement) {
        this.selectedElement.name = newName
      }
    }

    // Click on name to edit
    nameDisplay.addEventListener('click', enableEditMode.bind(this))

    // Click on edit button
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      enableEditMode.bind(this)()
    })

    // Save on blur
    nameInput.addEventListener('blur', saveName)

    // Save on Enter key
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        nameInput.blur()
      } else if (e.key === 'Escape') {
        nameInput.blur()
      }
    })
  }


  private updateTikZCode() {
    // Conversion factor: pixels to centimeters
    const pixelsPerCm = 10
    
    let tikzCode = '\\begin{tikzpicture}\n'
    
    this.elements.forEach(el => {
      // Convert pixel coordinates to centimeters
      const xCm = el.x / pixelsPerCm
      const yCm = el.y / pixelsPerCm
      
      switch (el.type) {
        case 'circle':
          const radiusCm = el.properties.radius / pixelsPerCm
          tikzCode += `\\filldraw[fill=${el.properties.fill}, draw=${el.properties.stroke}, line width=${el.properties.strokeWidth}pt] `
          tikzCode += `(${xCm.toFixed(2)},${-yCm.toFixed(2)}) circle [radius=${radiusCm.toFixed(2)}];\n`
          break
        case 'rect':
          const widthCm = el.properties.width / pixelsPerCm
          const heightCm = el.properties.height / pixelsPerCm
          tikzCode += `\\filldraw[fill=${el.properties.fill}, draw=${el.properties.stroke}, line width=${el.properties.strokeWidth}pt] `
          tikzCode += `(${xCm.toFixed(2)},${-yCm.toFixed(2)}) rectangle `
          tikzCode += `(${(xCm + widthCm).toFixed(2)},${(-yCm + heightCm).toFixed(2)});\n`
          break
        case 'line':
          const toXCm = el.properties.toX / pixelsPerCm
          const toYCm = el.properties.toY / pixelsPerCm
          tikzCode += `\\draw[${el.properties.stroke}, line width=${el.properties.strokeWidth}pt] `
          tikzCode += `(${xCm.toFixed(2)},${-yCm.toFixed(2)}) -- `
          tikzCode += `(${toXCm.toFixed(2)},${-toYCm.toFixed(2)});\n`
          break
        case 'polyline':
          tikzCode += `\\draw[${el.properties.stroke}, line width=${el.properties.strokeWidth}pt] `
          const polylinePoints = el.properties.points.map((point: { x: number; y: number }) => {
            const pointXCm = point.x / pixelsPerCm
            const pointYCm = point.y / pixelsPerCm
            return `(${pointXCm.toFixed(2)},${-pointYCm.toFixed(2)})`
          })
          tikzCode += polylinePoints.join(' -- ') + ';\n'
          break
        case 'text':
          tikzCode += `\\node at (${xCm.toFixed(2)},${-yCm.toFixed(2)}) `
          tikzCode += `{${el.properties.text}};\n`
          break
      }
    })
    
    tikzCode += '\\end{tikzpicture}'
    
    const outputElement = document.getElementById('tikz-output')
    if (outputElement) {
      outputElement.textContent = tikzCode
    }
  }

  private getDashPattern(properties: any): number[] | undefined {
    if (properties.lineStyle === 'dashed') {
      return [properties.dashOn || 5, properties.dashOff || 5]
    } else if (properties.lineStyle === 'dotted') {
      return [1, properties.dashOff || 3]
    }
    return undefined
  }

  private getLinePoints(properties: any, element: TikZElement): number[] {
    const startX = element.x
    const startY = element.y
    const endX = properties.toX || startX + 50
    const endY = properties.toY || startY + 50

    if (properties.decorations === 'snake') {
      return this.createSnakePath(startX, startY, endX, endY)
    }

    if (properties.roundedCorners > 0) {
      return this.createRoundedLinePath(startX, startY, endX, endY, properties.roundedCorners)
    }

    return [startX, startY, endX, endY]
  }

  private createSnakePath(startX: number, startY: number, endX: number, endY: number): number[] {
    const dx = endX - startX
    const dy = endY - startY
    const length = Math.sqrt(dx * dx + dy * dy)
    const segments = Math.max(3, Math.floor(length / 20))
    const amplitude = Math.min(10, length / 10)
    
    const points: number[] = []
    
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const x = startX + dx * t
      const y = startY + dy * t
      
      // Add wave offset
      const waveOffset = Math.sin(t * Math.PI * 2) * amplitude
      const perpX = -dy / length
      const perpY = dx / length
      
      points.push(x + perpX * waveOffset, y + perpY * waveOffset)
    }
    
    return points
  }

  private createRoundedLinePath(startX: number, startY: number, endX: number, endY: number, radius: number): number[] {
    const dx = endX - startX
    const dy = endY - startY
    const length = Math.sqrt(dx * dx + dy * dy)
    
    // If the line is too short for rounding, return straight line
    if (length < radius * 2) {
      return [startX, startY, endX, endY]
    }
    
    const normalizedDx = dx / length
    const normalizedDy = dy / length
    
    // Calculate the points for rounded corners
    const cornerRadius = Math.min(radius, length / 4)
    const startCornerX = startX + normalizedDx * cornerRadius
    const startCornerY = startY + normalizedDy * cornerRadius
    const endCornerX = endX - normalizedDx * cornerRadius
    const endCornerY = endY - normalizedDy * cornerRadius
    
    // Create a smooth curve using quadratic bezier
    const controlX = (startCornerX + endCornerX) / 2
    const controlY = (startCornerY + endCornerY) / 2
    
    // Generate points along the rounded path
    const segments = Math.max(8, Math.floor(length / 10))
    const points: number[] = []
    
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const x = this.quadraticBezier(startCornerX, controlX, endCornerX, t)
      const y = this.quadraticBezier(startCornerY, controlY, endCornerY, t)
      points.push(x, y)
    }
    
    return points
  }

  private quadraticBezier(p0: number, p1: number, p2: number, t: number): number {
    return (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2
  }

  private applyRoundedCornersToPolyline(points: number[], radius: number): number[] {
    if (points.length < 6) return points // Need at least 3 points (6 coordinates)
    
    const result: number[] = []
    const numPoints = points.length / 2
    
    for (let i = 0; i < numPoints; i++) {
      const x = points[i * 2]
      const y = points[i * 2 + 1]
      
      if (i === 0) {
        // First point
        result.push(x, y)
      } else if (i === numPoints - 1) {
        // Last point
        result.push(x, y)
      } else {
        // Middle points - add rounded corner
        const prevX = points[(i - 1) * 2]
        const prevY = points[(i - 1) * 2 + 1]
        const nextX = points[(i + 1) * 2]
        const nextY = points[(i + 1) * 2 + 1]
        
        // Calculate corner rounding
        const cornerPoints = this.createCornerRounding(prevX, prevY, x, y, nextX, nextY, radius)
        result.push(...cornerPoints)
      }
    }
    
    return result
  }

  private createCornerRounding(prevX: number, prevY: number, cornerX: number, cornerY: number, nextX: number, nextY: number, radius: number): number[] {
    // Calculate vectors
    const inDx = cornerX - prevX
    const inDy = cornerY - prevY
    const outDx = nextX - cornerX
    const outDy = nextY - cornerY
    
    const inLength = Math.sqrt(inDx * inDx + inDy * inDy)
    const outLength = Math.sqrt(outDx * outDx + outDy * outDy)
    
    if (inLength === 0 || outLength === 0) return [cornerX, cornerY]
    
    // Normalize vectors
    const inNormX = inDx / inLength
    const inNormY = inDy / inLength
    const outNormX = outDx / outLength
    const outNormY = outDy / outLength
    
    // Calculate the actual radius to use
    const actualRadius = Math.min(radius, inLength / 2, outLength / 2)
    
    // Calculate start and end points of the rounded corner
    const startX = cornerX - inNormX * actualRadius
    const startY = cornerY - inNormY * actualRadius
    const endX = cornerX + outNormX * actualRadius
    const endY = cornerY + outNormY * actualRadius
    
    // Create a simple arc using quadratic bezier
    const controlX = cornerX
    const controlY = cornerY
    
    const segments = Math.max(4, Math.floor(actualRadius / 2))
    const result: number[] = []
    
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const x = this.quadraticBezier(startX, controlX, endX, t)
      const y = this.quadraticBezier(startY, controlY, endY, t)
      result.push(x, y)
    }
    
    return result
  }

  private addArrowTips(shape: any, properties: any) {
    if (!properties.arrowLeft && !properties.arrowRight) return

    const points = shape.points()
    if (points.length < 4) return

    const startX = points[0]
    const startY = points[1]
    const endX = points[points.length - 2]
    const endY = points[points.length - 1]

    // Calculate arrow direction and size
    const arrowSize = Math.max(8, properties.strokeWidth * 3)
    
    if (properties.arrowLeft) {
      const leftArrow = this.createArrowShape(startX, startY, endX, endY, arrowSize, properties.arrowLeftType || 'stealth', properties)
      leftArrow.id(shape.id() + '_left_arrow')
      this.layer.add(leftArrow)
    }
    
    if (properties.arrowRight) {
      const rightArrow = this.createArrowShape(endX, endY, startX, startY, arrowSize, properties.arrowRightType || 'stealth', properties)
      rightArrow.id(shape.id() + '_right_arrow')
      this.layer.add(rightArrow)
    }
  }

  private createArrowShape(x: number, y: number, fromX: number, fromY: number, size: number, type: string, properties: any) {
    const angle = Math.atan2(y - fromY, x - fromX)
    const arrowPoints = this.getArrowPoints(x, y, angle, size, type)
    
    return new Konva.Line({
      points: arrowPoints,
      stroke: properties.stroke || '#000000',
      strokeWidth: properties.strokeWidth || 0.4,
      opacity: properties.opacity || 1,
      lineCap: 'round',
      lineJoin: 'round',
      closed: type === 'triangle' || type === 'latex'
    })
  }

  private getArrowPoints(x: number, y: number, angle: number, size: number, type: string): number[] {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    
    switch (type) {
      case 'stealth':
        return [
          x, y,
          x - size * cos + size * 0.3 * sin, y - size * sin - size * 0.3 * cos,
          x - size * 0.7 * cos, y - size * 0.7 * sin,
          x - size * cos - size * 0.3 * sin, y - size * sin + size * 0.3 * cos,
          x, y
        ]
      case 'latex':
        return [
          x, y,
          x - size * cos + size * 0.4 * sin, y - size * sin - size * 0.4 * cos,
          x - size * 0.8 * cos, y - size * 0.8 * sin,
          x - size * cos - size * 0.4 * sin, y - size * sin + size * 0.4 * cos,
          x, y
        ]
      case 'triangle':
        return [
          x, y,
          x - size * cos + size * 0.5 * sin, y - size * sin - size * 0.5 * cos,
          x - size * cos - size * 0.5 * sin, y - size * sin + size * 0.5 * cos,
          x, y
        ]
      case 'to':
        return [
          x, y,
          x - size * cos + size * 0.2 * sin, y - size * sin - size * 0.2 * cos,
          x - size * 0.6 * cos, y - size * 0.6 * sin,
          x - size * cos - size * 0.2 * sin, y - size * sin + size * 0.2 * cos,
          x, y
        ]
      default:
        return [x, y, x - size * cos, y - size * sin]
    }
  }

  private compileToTikZ() {
    this.updateTikZCode()
    alert('TikZ code generated! Check the code panel.')
  }
}

// Global editor instance
let editor: TikZEditor | null = null

// Setup title editing functionality
function setupTitleEditing() {
  const titleSpan = document.getElementById('document-title')
  const editBtn = document.getElementById('edit-title-btn')
  const titleInput = document.getElementById('filename-input-edit') as HTMLInputElement
  const titleContainer = document.getElementById('title-container')

  if (!titleSpan || !editBtn || !titleInput || !titleContainer) {
    console.error('Title editing elements not found')
    return
  }

  function enableEditMode() {
    titleSpan!.style.display = 'none'
    editBtn!.style.display = 'none'
    titleInput!.style.display = 'block'
    titleInput!.value = titleSpan!.textContent || ''
    titleInput!.focus()
    titleInput!.select()
  }

  function saveTitle() {
    const newTitle = titleInput!.value.trim() || 'Untitled'
    titleSpan!.textContent = newTitle
    titleSpan!.style.display = 'inline'
    editBtn!.style.display = 'block'
    titleInput!.style.display = 'none'
  }

  // Click on title to edit
  titleSpan.addEventListener('click', enableEditMode)

  // Click on pen icon to edit
  editBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    enableEditMode()
  })

  // Save on blur
  titleInput.addEventListener('blur', saveTitle)

  // Save on Enter key
  titleInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      titleInput.blur()
    } else if (e.key === 'Escape') {
      titleInput.blur()
    }
  })
}

// Initialize the editor
function initEditor() {
  console.log('initEditor called')
  const container = document.querySelector<HTMLDivElement>('#app')
  if (!container) {
    console.error('App container not found')
    document.body.innerHTML = '<div style="padding: 20px; color: red;">Error: App container not found</div>'
    return
  }

  console.log('Container found, setting innerHTML')
  
  container.innerHTML = `
    <div class="top-bar">
      <div class="menu-items">
        <div class="menu-item">
          <button class="menu-btn">File</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option">New</a>
            <a href="#" class="menu-option">Open</a>
            <a href="#" class="menu-option">Save</a>
            <a href="#" class="menu-option">Save As...</a>
            <hr>
            <a href="#" class="menu-option">Export PDF</a>
            <a href="#" class="menu-option">Export PNG</a>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-btn">Edit</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option">Undo</a>
            <a href="#" class="menu-option">Redo</a>
            <hr>
            <a href="#" class="menu-option">Cut</a>
            <a href="#" class="menu-option">Copy</a>
            <a href="#" class="menu-option">Paste</a>
            <hr>
            <a href="#" class="menu-option">Delete</a>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-btn">View</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option" id="reset-view-option">Reset view to origin</a>
            <div class="menu-option-has-submenu" style="position: relative;">
              <a href="#" class="menu-option" id="configure-grid-option">Configure grid ▸</a>
              <div class="menu-submenu" id="grid-submenu">
                <a href="#" class="menu-option" id="toggle-grid-option">Turn grid off</a>
                <a href="#" class="menu-option" id="toggle-zero-lines-option">Turn 0-lines off</a>
              </div>
            </div>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-btn">Help</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option">Documentation</a>
            <a href="#" class="menu-option">Keyboard Shortcuts</a>
            <a href="#" class="menu-option">About</a>
          </div>
        </div>
      </div>
      <div class="title-container" id="title-container">
        <span class="document-title" id="document-title">Untitled</span>
        <button class="edit-icon-btn" id="edit-title-btn" aria-label="Edit title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <input type="text" class="filename-input-edit" id="filename-input-edit" value="Untitled" style="display: none;">
      </div>
    </div>
          <div class="main-content">
      <div class="canvas-container">
        <div id="tikz-canvas"></div>
        <button class="btn btn-primary floating-export-btn" id="compile-btn">Export</button>
        <div id="cursor-coords" style="position: absolute; bottom: 16px; left: 16px; padding: 6px 12px; font-family: monospace; font-size: 13px; pointer-events: none; display: none;">(0, 0)</div>
      </div>
      <div class="sidebar">
        <div class="sidebar-header">Create</div>
        
        <!-- Basics -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Basics</div>
          <div class="tool-category">
            <div class="tool-button" data-tool="line" title="Line">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </div>
              <div class="tool-label">Line</div>
            </div>
            <div class="tool-button" data-tool="rect" title="Rectangle">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                </svg>
              </div>
              <div class="tool-label">Rectangle</div>
            </div>
            <div class="tool-button" data-tool="square" title="Square">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                </svg>
              </div>
              <div class="tool-label">Square</div>
            </div>
            <div class="tool-button" data-tool="circle" title="Circle">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="9"/>
                </svg>
              </div>
              <div class="tool-label">Circle</div>
            </div>
            <div class="tool-button" data-tool="ellipse" title="Ellipse">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <ellipse cx="12" cy="12" rx="9" ry="6"/>
                </svg>
              </div>
              <div class="tool-label">Ellipse</div>
            </div>
            <div class="tool-button" data-tool="polygon" title="Polygon">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"/>
                </svg>
              </div>
              <div class="tool-label">Polygon</div>
            </div>
            <div class="tool-button" data-tool="text" title="Text">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="4,7 4,4 20,4 20,7"/>
                  <line x1="9" y1="20" x2="15" y2="20"/>
                  <line x1="12" y1="4" x2="12" y2="20"/>
                </svg>
              </div>
              <div class="tool-label">Text</div>
            </div>
          </div>
        </div>

        <!-- Graphs -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Graphs</div>
          <div class="tool-category">
            <div class="tool-button" data-tool="node" title="Node">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="8"/>
                  <circle cx="12" cy="12" r="3" fill="currentColor"/>
                </svg>
              </div>
              <div class="tool-label">Node</div>
            </div>
            <div class="tool-button" data-tool="edge" title="Edge">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="15,8 19,12 15,16"/>
                </svg>
              </div>
              <div class="tool-label">Edge</div>
            </div>
            <div class="tool-button" data-tool="tree" title="Tree">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="6" r="2"/>
                  <line x1="12" y1="8" x2="8" y2="14"/>
                  <line x1="12" y1="8" x2="16" y2="14"/>
                  <circle cx="8" cy="16" r="2"/>
                  <circle cx="16" cy="16" r="2"/>
                </svg>
              </div>
              <div class="tool-label">Tree</div>
            </div>
            <div class="tool-button" data-tool="matrix" title="Matrix">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <line x1="9" y1="3" x2="9" y2="21"/>
                  <line x1="15" y1="3" x2="15" y2="21"/>
                  <line x1="3" y1="9" x2="21" y2="9"/>
                  <line x1="3" y1="15" x2="21" y2="15"/>
                </svg>
              </div>
              <div class="tool-label">Matrix</div>
            </div>
            <div class="tool-button" data-tool="selfloop" title="Self-loop">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2a10 10 0 1 0 10 10"/>
                  <path d="M12 2a10 10 0 0 1 10 10"/>
                  <polyline points="8,12 12,8 16,12"/>
                </svg>
              </div>
              <div class="tool-label">Self-loop</div>
            </div>
          </div>
        </div>

        <!-- Math & Plots -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Math & Plots</div>
          <div class="tool-category">
            <div class="tool-button" data-tool="axis2d" title="2D Axis">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="12" x2="12" y2="1"/>
                  <line x1="12" y1="12" x2="23" y2="12"/>
                  <polyline points="10,3 12,1 14,3"/>
                  <polyline points="21,10 23,12 21,14"/>
                </svg>
              </div>
              <div class="tool-label">2D Axis</div>
            </div>
            <div class="tool-button" data-tool="axis3d" title="3D Axis">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="3" y1="3" x2="3" y2="21"/>
                  <line x1="3" y1="21" x2="21" y2="21"/>
                  <line x1="3" y1="21" x2="12" y2="12"/>
                  <polyline points="6,18 9,15 12,12"/>
                </svg>
              </div>
              <div class="tool-label">3D Axis</div>
            </div>
            <div class="tool-button" data-tool="grid" title="Grid">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <line x1="9" y1="3" x2="9" y2="21"/>
                  <line x1="15" y1="3" x2="15" y2="21"/>
                  <line x1="3" y1="9" x2="21" y2="9"/>
                  <line x1="3" y1="15" x2="21" y2="15"/>
                </svg>
              </div>
              <div class="tool-label">Grid</div>
            </div>
            <div class="tool-button" data-tool="brace" title="Brace">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/>
                  <path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>
                </svg>
              </div>
              <div class="tool-label">Brace</div>
            </div>
          </div>
        </div>

        <div class="sidebar-section" id="properties-section" style="display: none;">
          <div class="sidebar-section-title">Properties</div>
          <div id="property-panel">
            <p style="padding: 16px; color: #858585;">Select an element to edit properties</p>
          </div>
        </div>
      </div>
  </div>
`

  // Add theme toggle after DOM is set up
  const themeToggle = ThemeToggle()
  const topBar = container.querySelector('.top-bar')
  if (topBar) {
    topBar.appendChild(themeToggle)
    console.log('Theme toggle added to top bar')
  } else {
    console.error('Top bar not found')
  }

  // Setup title editing functionality
  setupTitleEditing()

  // Initialize editor after DOM is ready
  setTimeout(async () => {
    try {
      console.log('Loading Konva...')
      const konvaModule = await import('konva')
      Konva = konvaModule.default
      console.log('Konva loaded, creating TikZEditor instance')
      editor = new TikZEditor('tikz-canvas')
      console.log('Editor initialized successfully')
      
      // Setup View menu event listeners
      const resetViewOption = document.getElementById('reset-view-option')
      if (resetViewOption) {
        resetViewOption.addEventListener('click', (e) => {
          e.preventDefault()
          if (editor) editor.resetView()
        })
      }
      
      const toggleGridOption = document.getElementById('toggle-grid-option')
      if (toggleGridOption) {
        toggleGridOption.addEventListener('click', (e) => {
          e.preventDefault()
          if (editor) editor.toggleGrid()
        })
      }
      
      const toggleZeroLinesOption = document.getElementById('toggle-zero-lines-option')
      if (toggleZeroLinesOption) {
        toggleZeroLinesOption.addEventListener('click', (e) => {
          e.preventDefault()
          if (editor) editor.toggleZeroLines()
        })
      }
    } catch (error) {
      console.error('Error initializing editor:', error)
    }
  }, 100)
}

console.log('Script loading, readyState:', document.readyState)

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  console.log('Document still loading, waiting for DOMContentLoaded')
  document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded event fired')
    initEditor()
  })
} else {
  console.log('Document already ready, initializing immediately')
  initEditor()
}
