#pragma once

#include "crm/domain/SaleStatus.hpp"

#include <string>

namespace crm {

class Opportunity {
public:
    Opportunity(
        std::string id,
        std::string clientId,
        std::string sellerId,
        std::string description,
        double amount);

    const std::string& id() const;
    const std::string& clientId() const;
    const std::string& sellerId() const;
    const std::string& description() const;
    double amount() const;
    SaleStatus status() const;

    void setDescription(std::string description);
    void setAmount(double amount);
    void changeStatus(SaleStatus newStatus);

private:
    std::string id_;
    std::string clientId_;
    std::string sellerId_;
    std::string description_;
    double amount_;
    SaleStatus status_ = SaleStatus::Contact;
};

}  // namespace crm
