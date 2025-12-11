import React from 'react'
import { Route, Routes } from 'react-router'
import Dashboard from '../views/Dashboard'
import Login from '../views/login'

function RouteIndex() {
    return (
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path='/login' element={<Login />} />
        </Routes>
    )
}

export default RouteIndex