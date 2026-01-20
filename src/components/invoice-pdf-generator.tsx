"use client"

import { Invoice, invoiceThemes } from '@/lib/invoice-types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { jsPDF } from 'jspdf'
import { useEffect, useState } from 'react'
import { Button } from './ui/button'
import { Printer } from 'lucide-react'

interface InvoicePDFGeneratorProps {
  invoice: Invoice;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export function InvoicePDFGenerator({ 
  invoice, 
  className,
  variant = "default",
  size = "default"
}: InvoicePDFGeneratorProps) {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const generatePDF = () => {
    if (!isClient) return

    try {
      // Get selected theme or default to blue
      const theme = invoiceThemes.find(t => t.id === invoice.themeId) || invoiceThemes[0]
      
      // Create new jsPDF instance
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })
      
      const pageWidth = doc.internal.pageSize.width
      const pageHeight = doc.internal.pageSize.height
      const margin = 20
      let y = margin
      
      // --- Draw Header Ornament based on theme style ---
      const drawHeaderOrnament = () => {
        const p = theme.primary
        const a = theme.accent
        
        switch (theme.ornamentStyle) {
          case 'bars':
            // Professional horizontal bars
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, 0, pageWidth, 35, 'F')
            doc.setFillColor(a[0], a[1], a[2])
            doc.rect(0, 35, pageWidth, 3, 'F')
            break
            
          case 'diagonal':
            // Diagonal stripes pattern
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, 0, pageWidth, 38, 'F')
            // Add diagonal accent stripes
            doc.setFillColor(a[0], a[1], a[2])
            for (let i = -40; i < pageWidth + 40; i += 15) {
              doc.triangle(i, 0, i + 8, 0, i + 48, 38)
              doc.triangle(i + 8, 0, i + 48, 38, i + 56, 38)
            }
            // Overlay solid bar at bottom for clean edge
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, 32, pageWidth, 6, 'F')
            doc.setFillColor(a[0], a[1], a[2])
            doc.rect(0, 36, pageWidth, 2, 'F')
            break
            
          case 'elegant':
            // Elegant with decorative corners
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, 0, pageWidth, 35, 'F')
            // Add corner accents
            doc.setFillColor(a[0], a[1], a[2])
            // Left corner decoration
            doc.triangle(0, 0, 25, 0, 0, 25)
            // Right corner decoration
            doc.triangle(pageWidth, 0, pageWidth - 25, 0, pageWidth, 25)
            // Bottom accent line
            doc.rect(margin, 35, pageWidth - margin * 2, 2, 'F')
            break
            
          case 'wave':
            // Wave/curved pattern
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, 0, pageWidth, 38, 'F')
            // Draw wave accent at bottom
            doc.setFillColor(a[0], a[1], a[2])
            const waveY = 30
            for (let x = 0; x < pageWidth; x += 20) {
              doc.ellipse(x + 10, waveY, 12, 8, 'F')
            }
            // Clean up with overlay
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, 33, pageWidth, 5, 'F')
            doc.setFillColor(a[0], a[1], a[2])
            doc.rect(0, 36, pageWidth, 2, 'F')
            break
            
          case 'minimal':
            // Ultra minimal - thin line only
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, 0, pageWidth, 28, 'F')
            doc.setFillColor(a[0], a[1], a[2])
            doc.rect(0, 28, pageWidth, 1, 'F')
            break
        }
      }
      
      drawHeaderOrnament()
      
      // --- Header section with white text on colored background ---
      y = 15
      doc.setFont("helvetica", "bold")
      doc.setFontSize(24)
      doc.setTextColor(255, 255, 255) // White text
      doc.text("FAKTUR", margin, y)
      
      doc.setFontSize(10)
      doc.setFont("helvetica", "normal")
      doc.text(`No: ${invoice.number}`, margin, y + 8)
      
      // Add date information (right aligned) - white text
      const dateText = `Tanggal: ${formatDate(invoice.date)}`
      const dueDateText = `Jatuh Tempo: ${formatDate(invoice.dueDate)}`
      doc.text(dateText, pageWidth - margin - doc.getTextWidth(dateText), y)
      doc.text(dueDateText, pageWidth - margin - doc.getTextWidth(dueDateText), y + 8)
      
      // Reset text color for rest of document
      doc.setTextColor(0, 0, 0)
      
      // --- From/To section ---
      y = 50
      doc.setFont("helvetica", "bold")
      doc.text("DARI", margin, y)
      doc.text("UNTUK", pageWidth / 2 + 5, y)
      
      y += 7
      
      // Helper function to handle multiline text with proper line height
      const addMultiLineText = (text: string, x: number, y: number, maxWidth: number): number => {
        if (!text) return y
        
        const lineHeight = 5
        // Split text by newlines first
        const parts = text.split('\n')
        let currentY = y
        
        parts.forEach(part => {
          const lines = doc.splitTextToSize(part, maxWidth)
          doc.text(lines, x, currentY)
          currentY += lines.length * lineHeight
        })
        
        return currentY
      }
      
      // Format From address
      let fromY = y
      doc.setFont("helvetica", "bold")
      doc.text(invoice.from.name || "", margin, fromY)
      fromY += 5
      
      doc.setFont("helvetica", "normal")
      if (invoice.from.email) {
        doc.text(invoice.from.email, margin, fromY)
        fromY += 5
      }
      
      if (invoice.from.phone) {
        doc.text(invoice.from.phone, margin, fromY)
        fromY += 5
      }
      
      // Tambahkan NPWP jika ada
      if (invoice.from.npwp) {
        doc.text(`NPWP: ${invoice.from.npwp}`, margin, fromY)
        fromY += 5
      }
      
      // Handle multiline address
      fromY = addMultiLineText(
        invoice.from.address || "", 
        margin, 
        fromY,
        (pageWidth / 2) - margin - 5
      )
      
      // Format To address
      let toY = y
      doc.setFont("helvetica", "bold")
      doc.text(invoice.to.name || "", pageWidth / 2 + 5, toY)
      toY += 5
      
      doc.setFont("helvetica", "normal")
      if (invoice.to.email) {
        doc.text(invoice.to.email, pageWidth / 2 + 5, toY)
        toY += 5
      }
      
      if (invoice.to.phone) {
        doc.text(invoice.to.phone, pageWidth / 2 + 5, toY)
        toY += 5
      }
      
      // Tambahkan NPWP klien jika ada
      if (invoice.to.npwp) {
        doc.text(`NPWP: ${invoice.to.npwp}`, pageWidth / 2 + 5, toY)
        toY += 5
      }
      
      // Handle multiline address
      toY = addMultiLineText(
        invoice.to.address || "", 
        pageWidth / 2 + 5, 
        toY,
        (pageWidth / 2) - margin - 5
      )
      
      // Move to the position after the tallest address block
      y = Math.max(fromY, toY) + 10
      
      // --- Table section ---
      // Define column positions and widths
      const tableX = margin
      const tableWidth = pageWidth - (margin * 2)
      
      const cols = {
        desc: { x: tableX, width: tableWidth * 0.55 },
        qty: { x: tableX + (tableWidth * 0.55), width: tableWidth * 0.15 },
        price: { x: tableX + (tableWidth * 0.7), width: tableWidth * 0.15 },
        total: { x: tableX + (tableWidth * 0.85), width: tableWidth * 0.15 }
      }
      
      // Check if we need to add a new page
      const checkPageBreak = (requiredHeight: number) => {
        if (y + requiredHeight > pageHeight - margin * 2) {
          doc.addPage()
          y = margin
          return true
        }
        return false
      }
      
      // Table headers
      const drawTableHeader = () => {
        // Draw header background using theme tableHeader color
        doc.setFillColor(theme.tableHeader[0], theme.tableHeader[1], theme.tableHeader[2])
        doc.rect(margin, y - 5, pageWidth - (margin * 2), 10, 'F')
        
        doc.setFont("helvetica", "bold")
        doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]) // Theme primary text
        doc.text("Deskripsi", cols.desc.x + 2, y)
        doc.text("Jumlah", cols.qty.x + cols.qty.width, y, { align: 'right' })
        doc.text("Harga", cols.price.x + cols.price.width, y, { align: 'right' })
        doc.text("Total", cols.total.x + cols.total.width - 2, y, { align: 'right' })
        
        // Reset text color
        doc.setTextColor(0, 0, 0)
        
        y += 3
        doc.setDrawColor(theme.primary[0], theme.primary[1], theme.primary[2])
        doc.setLineWidth(0.5)
        doc.line(margin, y, pageWidth - margin, y)
        y += 5
      }
      
      drawTableHeader()
      
      // Add items
      doc.setFont("helvetica", "normal")
      invoice.items.forEach((item, index) => {
        // Estimate height needed for this row
        const description = item.description || "Item"
        
        // Meningkatkan jarak untuk deskripsi panjang
        const descLines = doc.splitTextToSize(description, cols.desc.width - 5)
        const lineHeight = 5
        const estimatedHeight = Math.max(descLines.length * lineHeight, 7) + 2
        
        // Check if we need a new page
        if (checkPageBreak(estimatedHeight + 10)) {
          drawTableHeader()
        }
        
        // Item description
        doc.text(descLines, cols.desc.x, y)
        
        // Calculate actual height used for this row
        const actualHeight = Math.max(descLines.length * lineHeight, 7)
        
        // Right-aligned numeric values - diposisikan di tengah secara vertikal relatif terhadap deskripsi
        const valueYPos = y + (actualHeight / 2) - (lineHeight / 2)
        
        doc.text(
          `${item.quantity}`, 
          cols.qty.x + cols.qty.width, 
          valueYPos, 
          { align: 'right' }
        )
        
        doc.text(
          formatCurrency(item.price).replace('Rp', ''), 
          cols.price.x + cols.price.width, 
          valueYPos, 
          { align: 'right' }
        )
        
        doc.text(
          formatCurrency(item.quantity * item.price).replace('Rp', ''), 
          cols.total.x + cols.total.width, 
          valueYPos, 
          { align: 'right' }
        )
        
        // Move to next row - height berdasarkan tinggi aktual deskripsi
        y += actualHeight + 4
      })
      
      // Draw a line after the items
      doc.setLineWidth(0.5)
      doc.setDrawColor(0, 0, 0)
      doc.line(margin, y, pageWidth - margin, y)
      y += 7
      
      // Calculate totals
      const subtotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
      const taxAmount = subtotal * (invoice.tax / 100)
      const total = subtotal + taxAmount
      
      // Check if summary needs a new page
      if (checkPageBreak(40)) {
        // We're on a new page, no need to add extra spacing
      }
      
      // Add subtotal, tax and total
      const subtotalText = formatCurrency(subtotal).replace('Rp', '')
      const totalText = formatCurrency(total).replace('Rp', '')
      
      // Subtotal row
      doc.setFont("helvetica", "normal")
      doc.text("Subtotal", cols.price.x, y)
      doc.text(subtotalText, cols.total.x + cols.total.width, y, { align: 'right' })
      
      y += 7
      
      // Add tax row if tax is greater than 0
      if (invoice.tax > 0) {
        const taxText = formatCurrency(taxAmount).replace('Rp', '')
        doc.text(`Pajak (${invoice.tax}%)`, cols.price.x, y)
        doc.text(taxText, cols.total.x + cols.total.width, y, { align: 'right' })
        y += 7
      }
      
      // Total row with double line
      doc.setLineWidth(0.5)
      doc.line(cols.price.x - 5, y - 3, pageWidth - margin, y - 3)
      
      // Tambahkan jarak tambahan setelah garis untuk label TOTAL
      y += 4
      
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12)
      doc.text("TOTAL", cols.price.x, y)
      doc.text(totalText, cols.total.x + cols.total.width, y, { align: 'right' })
      
      // Reset font size
      doc.setFontSize(11)
      doc.setFont("helvetica", "normal")
      
      // Sesuaikan jarak untuk bagian berikutnya
      y += 15
      
      // --- Payment Information section ---
      // Check if payment info needs a new page
      if (checkPageBreak(30)) {
        // We're on a new page, no need to add extra spacing
      }
      
      // Add payment information in a box
      doc.setDrawColor(200, 200, 200)
      doc.setLineWidth(0.5)
      doc.rect(margin, y, pageWidth - (margin * 2), 25)
      
      y += 7
      doc.setFont("helvetica", "bold")
      doc.text("Instruksi Pembayaran", margin + 5, y)
      
      y += 7
      doc.setFont("helvetica", "normal")
      
      // Format payment info to fit within box
      const paymentText = `Bank: ${invoice.payment.bank || ""}   |   Rekening: ${invoice.payment.accountNumber || ""}   |   A/N: ${invoice.payment.accountName || ""}`
      const paymentLines = doc.splitTextToSize(paymentText, pageWidth - (margin * 2) - 10)
      doc.text(paymentLines, margin + 5, y)
      
      // --- Notes section ---
      if (invoice.notes) {
        y += 20
        
        // Check if notes need a new page
        if (checkPageBreak(20)) {
          // We're on a new page, no need to add extra spacing
        }
        
        doc.setFont("helvetica", "bold")
        doc.text("Catatan", margin, y)
        y += 7
        
        doc.setFont("helvetica", "normal")
        const noteLines = doc.splitTextToSize(invoice.notes, pageWidth - (margin * 2))
        doc.text(noteLines, margin, y)
        
        // Adjust y position based on notes height
        y += noteLines.length * 5
      }
      
      // --- Signature section ---
      // Calculate remaining space on page
      const signatureHeight = 45
      const footerSpace = 15
      const remainingSpace = pageHeight - y - margin - footerSpace
      
      // Only add new page if there's really not enough space
      if (remainingSpace < signatureHeight) {
        doc.addPage()
        y = margin
      }
      
      // Signature area - positioned on the right side
      const signatureX = pageWidth - margin - 60
      const signatureWidth = 60
      
      // Add minimal spacing before signature
      y += 5
      
      doc.setFont("helvetica", "normal")
      doc.setFontSize(11)
      doc.setTextColor(0, 0, 0)
      
      // City and date
      const signatureDate = `${formatDate(invoice.date)}`
      doc.text(signatureDate, signatureX + signatureWidth / 2, y, { align: 'center' })
      
      y += 6
      doc.text("Hormat Kami,", signatureX + signatureWidth / 2, y, { align: 'center' })
      
      // Signature space (reduced for compact layout)
      y += 20
      
      // Signature line
      doc.setLineWidth(0.3)
      doc.setDrawColor(0, 0, 0)
      doc.line(signatureX, y, signatureX + signatureWidth, y)
      
      // Name under signature line
      y += 5
      doc.setFont("helvetica", "bold")
      doc.text(invoice.from.name || "________________", signatureX + signatureWidth / 2, y, { align: 'center' })
      
      // --- Footer section ---
      // Draw Footer Ornament based on theme style
      const drawFooterOrnament = () => {
        const p = theme.primary
        const a = theme.accent
        const footerHeight = 15
        const footerY = pageHeight - footerHeight
        
        switch (theme.ornamentStyle) {
          case 'bars':
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, footerY, pageWidth, footerHeight, 'F')
            break
            
          case 'diagonal':
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, footerY, pageWidth, footerHeight, 'F')
            // Add small diagonal accents
            doc.setFillColor(a[0], a[1], a[2])
            doc.rect(0, footerY, pageWidth, 2, 'F')
            break
            
          case 'elegant':
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, footerY, pageWidth, footerHeight, 'F')
            // Add corner accents
            doc.setFillColor(a[0], a[1], a[2])
            doc.triangle(0, pageHeight, 15, pageHeight, 0, pageHeight - 15)
            doc.triangle(pageWidth, pageHeight, pageWidth - 15, pageHeight, pageWidth, pageHeight - 15)
            break
            
          case 'wave':
            doc.setFillColor(a[0], a[1], a[2])
            doc.rect(0, footerY - 3, pageWidth, 3, 'F')
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, footerY, pageWidth, footerHeight, 'F')
            break
            
          case 'minimal':
            doc.setFillColor(a[0], a[1], a[2])
            doc.rect(0, footerY, pageWidth, 1, 'F')
            doc.setFillColor(p[0], p[1], p[2])
            doc.rect(0, footerY + 1, pageWidth, footerHeight - 1, 'F')
            break
        }
      }
      
      drawFooterOrnament()
      
      // Footer text
      doc.setFont("helvetica", "normal")
      doc.setFontSize(9)
      doc.setTextColor(255, 255, 255) // White text
      doc.text("Terima kasih atas kepercayaan Anda!", pageWidth / 2, pageHeight - 7, { align: 'center' })
      
      // Save PDF
      doc.save(`faktur-${invoice.number}.pdf`)
      
      console.log("PDF generated successfully")
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Terjadi kesalahan saat membuat PDF. Silakan coba lagi.")
    }
  }

  return (
    <Button
      onClick={generatePDF}
      className={className}
      variant={variant}
      size={size}
    >
      <Printer className="h-4 w-4 mr-2" />
      <span className="hidden xs:inline">Generate PDF</span>
      <span className="xs:hidden">PDF</span>
    </Button>
  )
}
