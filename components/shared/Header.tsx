import React from 'react'

const Header = ({ title, subtitle }: { title: string, subtitle?: string }) => {
  return (
    <>
      <h2 className="h2-bold mt-10 ml-10 mr-10 text-dark-600">{title}</h2>
      {subtitle && <p className="mt-10 ml-10 mr-10 p-16-regular ">{subtitle}</p>}
    </>
  )
}

export default Header