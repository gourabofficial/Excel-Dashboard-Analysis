import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import * as XLSX from 'xlsx'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, BarChart3 } from 'lucide-react'

const FileUpload = () => {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const navigate = useNavigate()

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [])

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (selectedFile) => {
    setError('')
    
    // Validate file type
    if (!selectedFile.name.match(/\.(xlsx|xls|csv)$/)) {
      setError('Please select an Excel file (.xlsx, .xls) or CSV file')
      return
    }
    
    setFile(selectedFile)
  }

  const processFile = async () => {
    if (!file) return

    setLoading(true)
    setError('')

    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data)
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
      
      // Store data in localStorage for other components to access
      localStorage.setItem('excelData', JSON.stringify(jsonData))
      localStorage.setItem('fileName', file.name)
      
      // Navigate to table view
      setTimeout(() => {
        setLoading(false)
        navigate('/table')
      }, 1000)
      
    } catch (err) {
      setError('Error processing file. Please make sure it\'s a valid Excel or CSV file.')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center space-x-2 text-2xl">
            <FileSpreadsheet className="h-8 w-8 text-blue-600" />
            <span>Upload Excel File</span>
          </CardTitle>
          <p className="text-muted-foreground mt-2">
            Upload your Excel (.xlsx, .xls) or CSV file to visualize and analyze your data
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Drag and Drop Area */}
          <div
            className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="space-y-4">
              <Upload className={`mx-auto h-12 w-12 ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} />
              <div>
                <p className="text-lg font-medium">
                  {dragActive ? 'Drop your file here' : 'Drag and drop your file here'}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse
                </p>
              </div>
              
              <Input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Selected File Info */}
          {file && (
            <Card className="bg-green-50 border-green-200">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800">{file.name}</p>
                    <p className="text-sm text-green-600">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Message */}
          {error && (
            <Card className="bg-red-50 border-red-200">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <p className="text-red-800">{error}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Process Button */}
          <Button 
            onClick={processFile}
            disabled={!file || loading}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Process File
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Features Info */}
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <Upload className="h-8 w-8 text-blue-600 mx-auto" />
                <h3 className="font-semibold">Easy Upload</h3>
                <p className="text-sm text-muted-foreground">
                  Drag and drop or click to upload Excel and CSV files
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <FileSpreadsheet className="h-8 w-8 text-green-600 mx-auto" />
                <h3 className="font-semibold">Data Table</h3>
                <p className="text-sm text-muted-foreground">
                  View your data in a clean, sortable table format
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <BarChart3 className="h-8 w-8 text-purple-600 mx-auto" />
                <h3 className="font-semibold">Visualizations</h3>
                <p className="text-sm text-muted-foreground">
                  Create beautiful charts and graphs from your data
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default FileUpload