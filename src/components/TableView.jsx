import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, BarChart3, Download, FileSpreadsheet, AlertCircle, Filter, X, ChevronLeft, ChevronRight, RotateCcw, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'

const TableView = () => {
  const [data, setData] = useState([])
  const [fileName, setFileName] = useState('')
  const [globalSearch, setGlobalSearch] = useState('')
  const [columnFilters, setColumnFilters] = useState({})
  const [sortColumn, setSortColumn] = useState(null)
  const [sortDirection, setSortDirection] = useState('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [showColumnFilters, setShowColumnFilters] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const storedData = localStorage.getItem('excelData')
    const storedFileName = localStorage.getItem('fileName')
    
    if (storedData) {
      setData(JSON.parse(storedData))
      setFileName(storedFileName || 'Uploaded File')
    }
  }, [])

  const headers = data.length > 0 ? data[0] : []
  const rows = data.slice(1)

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let filtered = rows

    // Apply global search
    if (globalSearch) {
      filtered = filtered.filter(row => 
        row.some(cell => 
          cell?.toString().toLowerCase().includes(globalSearch.toLowerCase())
        )
      )
    }

    // Apply column-specific filters
    Object.entries(columnFilters).forEach(([columnIndex, filterValue]) => {
      if (filterValue && filterValue.trim()) {
        filtered = filtered.filter(row => {
          const cellValue = row[parseInt(columnIndex)]?.toString().toLowerCase() || ''
          return cellValue.includes(filterValue.toLowerCase())
        })
      }
    })

    // Apply sorting
    if (sortColumn !== null) {
      filtered.sort((a, b) => {
        const aVal = a[sortColumn] || ''
        const bVal = b[sortColumn] || ''
        
        // Try to parse as numbers
        const aNum = parseFloat(aVal)
        const bNum = parseFloat(bVal)
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortDirection === 'asc' ? aNum - bNum : bNum - aNum
        }
        
        // String comparison
        const aStr = aVal.toString().toLowerCase()
        const bStr = bVal.toString().toLowerCase()
        
        if (sortDirection === 'asc') {
          return aStr.localeCompare(bStr)
        } else {
          return bStr.localeCompare(aStr)
        }
      })
    }

    return filtered
  }, [rows, globalSearch, columnFilters, sortColumn, sortDirection])

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedData.length / itemsPerPage)
  const paginatedData = filteredAndSortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [globalSearch, columnFilters])

  const handleSort = (columnIndex) => {
    if (sortColumn === columnIndex) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(columnIndex)
      setSortDirection('asc')
    }
  }

  const handleColumnFilter = (columnIndex, value) => {
    setColumnFilters(prev => ({
      ...prev,
      [columnIndex]: value
    }))
  }

  const clearAllFilters = () => {
    setGlobalSearch('')
    setColumnFilters({})
    setSortColumn(null)
    setSortDirection('asc')
    setCurrentPage(1)
  }

  const clearColumnFilter = (columnIndex) => {
    setColumnFilters(prev => {
      const newFilters = { ...prev }
      delete newFilters[columnIndex]
      return newFilters
    })
  }

  const getDataTypeIcon = (columnIndex) => {
    const sampleValues = rows.slice(0, 10).map(row => row[columnIndex]).filter(Boolean)
    const numericCount = sampleValues.filter(val => !isNaN(parseFloat(val))).length
    const dateCount = sampleValues.filter(val => !isNaN(Date.parse(val))).length
    
    if (numericCount > sampleValues.length * 0.7) return '123'
    if (dateCount > sampleValues.length * 0.7) return '📅'
    return 'Aa'
  }

  const exportData = () => {
    const exportRows = globalSearch || Object.keys(columnFilters).length > 0 ? filteredAndSortedData : rows
    const csvContent = [headers, ...exportRows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${fileName.split('.')[0]}_${globalSearch || Object.keys(columnFilters).length > 0 ? 'filtered_' : ''}data.csv`
    link.click()
    window.URL.revokeObjectURL(url)
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
            <p className="text-muted-foreground mb-4">
              Please upload an Excel file first to view the data table.
            </p>
            <Button onClick={() => navigate('/')}>
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Upload File
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Enhanced Data Table</h2>
          <p className="text-muted-foreground">
            File: {fileName} • {rows.length} rows • {headers.length} columns
            {(globalSearch || Object.keys(columnFilters).length > 0) && (
              <span className="text-blue-600"> • {filteredAndSortedData.length} filtered</span>
            )}
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export {(globalSearch || Object.keys(columnFilters).length > 0) ? 'Filtered ' : ''}Data
          </Button>
          <Button onClick={() => navigate('/visualize')}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Visualize Data
          </Button>
        </div>
      </div>

      {/* Enhanced Table Controls */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          {/* Global Search and Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search across all columns..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowColumnFilters(!showColumnFilters)}
                className={showColumnFilters ? 'bg-blue-50 text-blue-600' : ''}
              >
                <Filter className="h-4 w-4 mr-2" />
                Column Filters
              </Button>
              {(globalSearch || Object.keys(columnFilters).length > 0 || sortColumn !== null) && (
                <Button variant="outline" size="sm" onClick={clearAllFilters}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Clear All
                </Button>
              )}
            </div>
          </div>

          {/* Active Filters Display */}
          {(globalSearch || Object.keys(columnFilters).length > 0) && (
            <div className="flex flex-wrap gap-2">
              {globalSearch && (
                <div className="flex items-center space-x-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm">
                  <Search className="h-3 w-3" />
                  <span>Global: "{globalSearch}"</span>
                  <button
                    onClick={() => setGlobalSearch('')}
                    className="ml-1 hover:bg-blue-200 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {Object.entries(columnFilters).map(([columnIndex, filterValue]) => (
                <div key={columnIndex} className="flex items-center space-x-1 bg-green-100 text-green-800 px-2 py-1 rounded-md text-sm">
                  <Filter className="h-3 w-3" />
                  <span>{headers[columnIndex]}: "{filterValue}"</span>
                  <button
                    onClick={() => clearColumnFilter(columnIndex)}
                    className="ml-1 hover:bg-green-200 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Items per page selector */}
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2 text-sm">
              <span>Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value))
                  setCurrentPage(1)
                }}
                className="border rounded px-2 py-1"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={filteredAndSortedData.length}>All</option>
              </select>
              <span>rows</span>
            </div>
            
            <div className="text-sm text-muted-foreground">
              Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredAndSortedData.length)} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredAndSortedData.length)} of{' '}
              {filteredAndSortedData.length} entries
              {filteredAndSortedData.length !== rows.length && (
                <span className="text-blue-600"> (filtered from {rows.length} total)</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Data Preview</span>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              {sortColumn !== null && (
                <span className="flex items-center">
                  Sorted by: {headers[sortColumn]}
                  {sortDirection === 'asc' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />}
                </span>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto max-h-[600px] border rounded-lg">
            <Table>
              <TableHeader className="sticky top-0 bg-white z-10">
                <TableRow>
                  <TableHead className="w-16 text-center border-r">#</TableHead>
                  {headers.map((header, index) => (
                    <TableHead 
                      key={index}
                      className="cursor-pointer hover:bg-gray-50 select-none border-r min-w-[150px]"
                      onClick={() => handleSort(index)}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs opacity-60">{getDataTypeIcon(index)}</span>
                            <span className="font-medium">{header || `Column ${index + 1}`}</span>
                          </div>
                          <div className="flex items-center">
                            {sortColumn === index ? (
                              sortDirection === 'asc' ? (
                                <ArrowUp className="h-4 w-4 text-blue-600" />
                              ) : (
                                <ArrowDown className="h-4 w-4 text-blue-600" />
                              )
                            ) : (
                              <ArrowUpDown className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                        </div>
                        
                        {/* Column Filter Input */}
                        {showColumnFilters && (
                          <div className="relative" onClick={(e) => e.stopPropagation()}>
                            <Input
                              placeholder={`Filter ${header}...`}
                              value={columnFilters[index] || ''}
                              onChange={(e) => handleColumnFilter(index, e.target.value)}
                              className="text-xs h-8"
                            />
                            {columnFilters[index] && (
                              <button
                                onClick={() => clearColumnFilter(index)}
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.map((row, rowIndex) => (
                  <TableRow key={rowIndex} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-xs text-muted-foreground text-center border-r bg-gray-50">
                      {(currentPage - 1) * itemsPerPage + rowIndex + 1}
                    </TableCell>
                    {row.map((cell, cellIndex) => (
                      <TableCell key={cellIndex} className="border-r">
                        <div className="max-w-xs">
                          <div className="truncate" title={cell}>
                            {cell || <span className="text-gray-400 italic">empty</span>}
                          </div>
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                >
                  First
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="w-8 h-8 p-0"
                    >
                      {pageNum}
                    </Button>
                  )
                })}
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  Last
                </Button>
              </div>
            </div>
          )}
          
          {filteredAndSortedData.length === 0 && (globalSearch || Object.keys(columnFilters).length > 0) && (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
              <p className="text-muted-foreground mb-4">
                No data matches your current filters. Try adjusting your search terms or clearing filters.
              </p>
              <Button variant="outline" onClick={clearAllFilters}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Clear All Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced Data Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{rows.length}</p>
              <p className="text-sm text-muted-foreground">Total Rows</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{headers.length}</p>
              <p className="text-sm text-muted-foreground">Columns</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{filteredAndSortedData.length}</p>
              <p className="text-sm text-muted-foreground">Filtered Rows</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {rows.length > 0 ? ((filteredAndSortedData.length / rows.length) * 100).toFixed(1) : 0}%
              </p>
              <p className="text-sm text-muted-foreground">Data Visible</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{totalPages}</p>
              <p className="text-sm text-muted-foreground">Total Pages</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-indigo-600">{Object.keys(columnFilters).length}</p>
              <p className="text-sm text-muted-foreground">Active Filters</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default TableView