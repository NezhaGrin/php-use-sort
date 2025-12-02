# PHP Use Sort

一个 VS Code 扩展，用于按字符长度自动排序 PHP `use` 语句。

## 功能

- 自动检测并排序 PHP 文件中的所有 `use` 语句
- 按字符长度从短到长排序
- 保持原有缩进和格式
- 支持 `use`、`use function` 和 `use const` 语句

## 使用方法

1. 在 VS Code/Cursor 中打开 PHP 文件
2. 按 `Ctrl+Shift+P`（Mac 为 `Cmd+Shift+P`）打开命令面板
3. 输入并选择 "Sort PHP Use Statements by Length"
4. 所有 `use` 语句将按字符长度排序

## 示例

**排序前：**
```php
use App\Models\VeryLongClassName;
use App\Services\Service;
use App\Models\User;
use App\Repositories\Repository;
```

**排序后：**
```php
use App\Services\Service;
use App\Models\User;
use App\Repositories\Repository;
use App\Models\VeryLongClassName;
```

## 要求

- VS Code/Cursor 版本 1.100.0 或更高
- PHP 文件（`.php` 扩展名）
