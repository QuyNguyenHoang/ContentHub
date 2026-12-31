import React from 'react'
import { Outlet } from 'react-router-dom'
import { CContainer } from '@coreui/react'
import './AppContent.css'

const AppContent: React.FC = () => {
  return (
    <CContainer className="admin-content" fluid>
      <Outlet />
    </CContainer>
  )
}

export default React.memo(AppContent)
