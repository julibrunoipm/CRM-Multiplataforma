#pragma once

#include <string>

namespace crm {

class Client {
public:
    Client(std::string id, std::string name, std::string assignedSellerId);

    const std::string& id() const;
    const std::string& name() const;
    const std::string& email() const;
    const std::string& phone() const;
    const std::string& needs() const;
    const std::string& assignedSellerId() const;
    bool isActive() const;

    void setName(std::string name);
    void setEmail(std::string email);
    void setPhone(std::string phone);
    void setNeeds(std::string needs);
    void setAssignedSellerId(std::string sellerId);
    void setActive(bool active);

private:
    std::string id_;
    std::string name_;
    std::string email_;
    std::string phone_;
    std::string needs_;
    std::string assignedSellerId_;
    bool active_ = true;
};

}  // namespace crm
