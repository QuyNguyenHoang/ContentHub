import React from 'react'
import { CFooter } from '@coreui/react'
import './AppFooter.css'

const AppFooter = () => {
  return (
    <CFooter className="admin-footer">
      <div>
        <a href="https://coreui.io" target="_blank" rel="noopener noreferrer">
          Content Hub
        </a>
        <span className="ms-1">&copy; 2025 creativeLabs.</span>
      </div>
      <div>
        <span className="me-1">Powered by</span>
        <a href="https://coreui.io/react" target="_blank" rel="noopener noreferrer">
          Content Hub Admin
        </a>
      </div>
    </CFooter>
  )
}

export default React.memo(AppFooter)
