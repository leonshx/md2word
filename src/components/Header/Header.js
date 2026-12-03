import React, { useState, useEffect } from 'react';
import { Layout, Button, Typography, Space, Tooltip, message } from 'antd';
import { 
  SettingOutlined, 
  ExportOutlined, 
  LoadingOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import { useDocument } from '../../contexts/DocumentContext/DocumentContext';
import { exportToWord } from '../../services/exportService';
import { getLatexExportService } from '../../services/latexExportService';

const { Header: AntHeader } = Layout;
const { Title } = Typography;

// 添加全局样式以修复下拉菜单对齐问题
const addGlobalStyle = () => {
  const style = document.createElement('style');
  style.innerHTML = `
    .ant-dropdown-menu-item {
      display: flex !important;
      align-items: center !important;
    }
    
    .ant-dropdown-menu-item .anticon,
    .ant-dropdown-menu-item img {
      margin-right: 8px !important;
      flex-shrink: 0 !important;
    }
    
    .ant-dropdown-menu-title-content {
      flex-grow: 1 !important;
      text-align: left !important;
    }
  `;
  document.head.appendChild(style);
};

const StyledHeader = styled(AntHeader)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  height: 64px;
  line-height: 64px;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
`;

const HeaderTitle = styled(Title)`
  margin: 0 !important;
  font-size: 20px !important;
  color: #1890ff !important;
`;

const ButtonGroup = styled(Space)`
  display: flex;
`;

// 固定宽度的导出按钮样式
const ExportButton = styled(Button)`
  width: 140px !important; /* 固定按钮宽度，与排版设置按钮保持一致 */
  text-align: center;
`;

const Header = ({ toggleSettings, settingsVisible }) => {
  const { markdown, formatSettings } = useDocument();
  const [exportLoading, setExportLoading] = useState(false);

  // 添加全局样式
  useEffect(() => {
    addGlobalStyle();
  }, []);



  const handleExport = async () => {
    try {
      setExportLoading(true);
      
      // 检查是否包含LaTeX公式来显示相应提示
      const hasLatex = markdown.includes('$') || markdown.includes('\\[') || markdown.includes('\\(');
      const loadingText = hasLatex 
        ? '正在导出Word文档，检测到LaTeX公式，正在转换中...' 
        : '正在导出Word文档...';
      
      const hideLoading = message.loading(loadingText, 0);
      
      // 🔧 每次导出前清理LaTeX缓存，确保修复后的代码生效
      const latexService = getLatexExportService();
      console.log('[Header] 🧹 清理LaTeX缓存以应用最新修复...');
      latexService.resetAfterFix(); // 使用专门的修复后重置方法
      
      await exportToWord(markdown, formatSettings);
      
      // 隐藏加载提示并显示成功消息
      hideLoading();
      message.success('Word文档导出成功！', 2);
      
    } catch (error) {
      console.error('[Header] 导出失败:', error);
      message.error('导出失败，请检查文档内容后重试', 3);
    } finally {
      setExportLoading(false);
    }
  };
  
  return (
    <StyledHeader>
      <HeaderLeft>
        <HeaderTitle level={3}>Word快速排版助手——MD2Word</HeaderTitle>
      </HeaderLeft>
      
      <ButtonGroup>
        <Button 
          type={settingsVisible ? "primary" : "default"}
          icon={<SettingOutlined />} 
          onClick={toggleSettings}
        >
          排版格式设置
        </Button>
        <Tooltip 
          title={exportLoading ? "正在导出中，请耐心等待..." : "智能导出：有LaTeX公式时等待后台处理完成导出，无公式时快速导出"}
          placement="bottomRight"
          mouseEnterDelay={0.3}
        >
          <ExportButton 
            type="primary" 
            icon={exportLoading ? <LoadingOutlined spin /> : <ExportOutlined />} 
            onClick={handleExport}
            disabled={exportLoading}
          >
            {exportLoading ? '导出中...' : '导出Word文档'}
          </ExportButton>
        </Tooltip>
      </ButtonGroup>
      
    </StyledHeader>
  );
};

export default Header; 