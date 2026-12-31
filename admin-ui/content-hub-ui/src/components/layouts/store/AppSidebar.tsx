import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarFooter,
  CSidebarHeader,
  CSidebarToggler,
} from '@coreui/react'
import { AppSidebarNav } from './AppSidebarNav'
import navigation from './nav'
import { Link } from 'react-router-dom'
import './AppSidebar.css'

// Cùng logo với trang người dùng, nằm trong thư mục public
const logo = '/learning.png'

interface RootState {
  sidebarShow: boolean
  sidebarUnfoldable: boolean
}

const AppSidebar: React.FC = () => {
  const dispatch = useDispatch()
  const sidebarShow = useSelector((state: RootState) => state.sidebarShow)
  const unfoldable = useSelector((state: RootState) => state.sidebarUnfoldable)

  return (
    <CSidebar
      position="fixed"
      colorScheme="dark"
      className="admin-sidebar"
      visible={sidebarShow}
      unfoldable={unfoldable}
      onVisibleChange={(visible) =>
        dispatch({ type: 'set', sidebarShow: visible })
      }
    >
      <CSidebarHeader>

        {/* ✅ KHÔNG bọc <Link> bên trong nữa → tránh <a> lồng <a> */}
        <CSidebarBrand as={Link} to="/">
          <span className="sidebar-brand-full">
            <img src={logo} width={40} height={40} alt="" />
            <span>
              Content Hub
              <small>Admin</small>
            </span>
          </span>
          <img
            src={logo}
            className="sidebar-brand-narrow"
            width={40}
            height={40}
            alt="Content Hub"
          />
        </CSidebarBrand>

        <CCloseButton
          className="d-lg-none"
          dark
          onClick={() =>
            dispatch({ type: 'set', sidebarShow: false })
          }
        />
      </CSidebarHeader>

      <AppSidebarNav items={navigation} />

      <CSidebarFooter className="d-none d-lg-flex">
        <CSidebarToggler
          aria-label="Collapse sidebar"
          onClick={() =>
            dispatch({
              type: 'set',
              sidebarUnfoldable: !unfoldable,
            })
          }
        />
      </CSidebarFooter>
    </CSidebar>
  )
}

export default React.memo(AppSidebar)
