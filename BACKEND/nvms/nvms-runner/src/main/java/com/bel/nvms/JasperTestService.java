/*
 * package com.bel.nvms;
 * 
 * import net.sf.jasperreports.engine.JasperCompileManager; import
 * net.sf.jasperreports.engine.JasperReport; import
 * org.springframework.stereotype.Service;
 * 
 * import java.io.InputStream;
 * 
 * @Service public class JasperTestService {
 * 
 * public void testCompile() throws Exception {
 * 
 * InputStream inputStream = getClass()
 * .getResourceAsStream("/reports/test-report.jrxml");
 * 
 * System.out.println("Report stream = " + inputStream);
 * 
 * if (inputStream == null) { throw new
 * RuntimeException("JRXML file not found"); }
 * 
 * JasperReport report = JasperCompileManager.compileReport(inputStream);
 * 
 * System.out.println("Jasper report compiled successfully: " +
 * report.getName()); } }
 */