const LandingLayout = ({
    children
  }: {
    children: React.ReactNode;
  }) => {
    return (
      <main className="">
        <div className="">
          {children}
        </div>
        </main>
     );
  }
   
  export default LandingLayout;