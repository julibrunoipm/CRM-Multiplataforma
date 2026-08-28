#pragma once

#include <string>
#include <string_view>

namespace crm {

enum class SaleStatus {
    Contact,
    Negotiation,
    Won,
    Lost,
};

std::string saleStatusToString(SaleStatus status);
SaleStatus saleStatusFromString(std::string_view status);
bool isClosed(SaleStatus status);

}  // namespace crm
