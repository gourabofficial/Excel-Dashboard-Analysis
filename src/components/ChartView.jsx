import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart3, 
  LineChart as LineChartIcon, 
  PieChart as PieChartIcon, 
  AlertCircle, 
  FileSpreadsheet,
  Download,
  Settings
} from 'lucide-react'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C']

const ChartView = () => {
  const [data, setData] = useState([])
  const [fileName, setFileName] = useState('')
  const [selectedXColumn, setSelectedXColumn] = useState(0)
  const [selectedYColumn, setSelectedYColumn] = useState(1)
  const navigate = useNavigate()

  useEffect(() => {
    const storedData = localStorage.getItem('excelData')
    const storedFileName = localStorage.getItem('fileName')
    
    if (storedData) {
      const parsedData = JSON.parse(storedData)
      setData(parsedData)
      setFileName(storedFileName || 'Uploaded File')
    }
  }, [])

  const headers = data.length > 0 ? data[0] : []
  const rows = data.slice(1)

  // Prepare chart data
  const chartData = useMemo(() => {
    if (rows.length === 0) return []
    
    return rows.slice(0, 50).map((row, index) => {
      const xValue = row[selectedXColumn] || `Row ${index + 1}`
      const yValue = parseFloat(row[selectedYColumn]) || 0
      
      return {
        name: xValue.toString(),
        value: yValue,
        originalRow: row
      }
    }).filter(item => !isNaN(item.value))
  }, [rows, selectedXColumn, selectedYColumn])

  // Prepare pie chart data
  const pieChartData = useMemo(() => {
    if (rows.length === 0) return []
    
    const grouped = {}
    rows.forEach(row => {
      const key = row[selectedXColumn] || 'Unknown'
      const value = parseFloat(row[selectedYColumn]) || 0
      
      if (grouped[key]) {
        grouped[key] += value
      } else {
        grouped[key] = value
      }
    })
    
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10) // Top 10 categories
  }, [rows, selectedXColumn, selectedYColumn])

  const exportChart = (chartType) => {
    const exportData = chartType === 'pie' ? pieChartData : chartData
    const csvContent = [
      ['Name', 'Value'],
      ...exportData.map(item => [item.name, item.value])
    ]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${fileName.split('.')[0]}_${chartType}_data.csv`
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
              Please upload an Excel file first to create visualizations.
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

  const numericColumns = headers.map((header, index) => {
    const hasNumericData = rows.some(row => !isNaN(parseFloat(row[index])))
    return { header, index, hasNumericData }
  }).filter(col => col.hasNumericData)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Data Visualization</h2>
          <p className="text-muted-foreground">
            File: {fileName} • {chartData.length} data points visualized
          </p>
        </div>
      </div>

      {/* Column Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Chart Configuration</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">X-Axis (Categories)</label>
              <select
                value={selectedXColumn}
                onChange={(e) => setSelectedXColumn(parseInt(e.target.value))}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {headers.map((header, index) => (
                  <option key={index} value={index}>
                    {header || `Column ${index + 1}`}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Y-Axis (Values)</label>
              <select
                value={selectedYColumn}
                onChange={(e) => setSelectedYColumn(parseInt(e.target.value))}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {numericColumns.map(({ header, index }) => (
                  <option key={index} value={index}>
                    {header || `Column ${index + 1}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Tabs defaultValue="bar" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="bar" className="flex items-center space-x-2">
            <BarChart3 className="h-4 w-4" />
            <span>Bar Chart</span>
          </TabsTrigger>
          <TabsTrigger value="line" className="flex items-center space-x-2">
            <LineChartIcon className="h-4 w-4" />
            <span>Line Chart</span>
          </TabsTrigger>
          <TabsTrigger value="pie" className="flex items-center space-x-2">
            <PieChartIcon className="h-4 w-4" />
            <span>Pie Chart</span>
          </TabsTrigger>
        </TabsList>

        {/* Bar Chart */}
        <TabsContent value="bar" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Bar Chart</CardTitle>
              <Button variant="outline" size="sm" onClick={() => exportChart('bar')}>
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData.slice(0, 20)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval={0}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="value" 
                      fill="#3B82F6" 
                      name={headers[selectedYColumn] || 'Value'}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Line Chart */}
        <TabsContent value="line" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Line Chart</CardTitle>
              <Button variant="outline" size="sm" onClick={() => exportChart('line')}>
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData.slice(0, 30)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval={0}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      name={headers[selectedYColumn] || 'Value'}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pie Chart */}
        <TabsContent value="pie" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Pie Chart</CardTitle>
              <Button variant="outline" size="sm" onClick={() => exportChart('pie')}>
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [value, headers[selectedYColumn] || 'Value']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Chart Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{chartData.length}</p>
              <p className="text-sm text-muted-foreground">Data Points</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {chartData.length > 0 ? Math.max(...chartData.map(d => d.value)).toFixed(2) : 0}
              </p>
              <p className="text-sm text-muted-foreground">Max Value</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {chartData.length > 0 ? Math.min(...chartData.map(d => d.value)).toFixed(2) : 0}
              </p>
              <p className="text-sm text-muted-foreground">Min Value</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {chartData.length > 0 ? 
                  (chartData.reduce((sum, d) => sum + d.value, 0) / chartData.length).toFixed(2) : 0}
              </p>
              <p className="text-sm text-muted-foreground">Average</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ChartView